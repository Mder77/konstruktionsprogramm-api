using System;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace Konstruktionsprogramm.Desktop;

/// <summary>
/// Manifestgebundene Übergabe an Autodesk Inventor und 3ds Max.
/// Freie Shell-Aufrufe, freie Argumente und nicht freigegebene Manifeste sind verboten.
/// </summary>
public sealed class LocalCadBridge : IDisposable
{
    private const int InventorPartDocument = 12290;
    private const int InventorAssemblyDocument = 12291;
    private CoreWebView2? _webView;

    public void Register(CoreWebView2 webView)
    {
        _webView = webView;
        webView.WebMessageReceived += OnWebMessageReceived;
    }

    private async void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs eventArgs)
    {
        string? id = null;
        var inventor = true;
        try
        {
            using var document = JsonDocument.Parse(eventArgs.WebMessageAsJson);
            var root = document.RootElement;
            if (!root.TryGetProperty("type", out var type)) return;
            var messageType = type.GetString();
            if (messageType is not "inventor-launch" and not "three-ds-max-launch") return;

            inventor = messageType == "inventor-launch";
            id = root.TryGetProperty("id", out var idElement) ? idElement.GetString() : null;
            var projectName = root.TryGetProperty("projectName", out var projectElement)
                ? projectElement.GetString() : "Konstruktionsprojekt";
            if (!root.TryGetProperty("manifest", out var manifest))
            {
                Post(id, inventor, false, "Das Manifest fehlt.", null);
                return;
            }

            if (inventor && (!manifest.TryGetProperty("status", out var status) || status.GetString() != "approved"))
            {
                Post(id, true, false, "Die Inventor-Erzeugung wurde blockiert: Das Manifest wurde noch nicht sichtbar menschlich freigegeben.", null);
                return;
            }

            var safeName = SanitizeFileName(projectName ?? "Konstruktionsprojekt");
            var projectRoot = ResolveProjectRoot(manifest, safeName);
            var applicationFolder = inventor ? "inventor" : "3dsmax";
            var automationRoot = Path.Combine(projectRoot, "_automation", applicationFolder);
            Directory.CreateDirectory(automationRoot);
            var manifestPath = Path.Combine(automationRoot, $"{safeName}-{applicationFolder}-handoff.json");
            await File.WriteAllTextAsync(manifestPath, manifest.GetRawText());

            var executable = inventor ? FindInventorExecutable() : FindThreeDsMaxExecutable();
            if (executable is null)
            {
                Post(id, inventor, false, inventor ? "Autodesk Inventor wurde nicht gefunden. Bitte die Inventor-Installation prüfen." : "Autodesk 3ds Max wurde nicht gefunden. Bitte die 3ds-Max-Installation prüfen.", manifestPath);
                return;
            }

            Process.Start(new ProcessStartInfo
            {
                FileName = executable,
                UseShellExecute = true,
                WorkingDirectory = Path.GetDirectoryName(executable) ?? AppContext.BaseDirectory,
            });

            if (!inventor)
            {
                Post(id, false, true, "3ds Max wurde gestartet. Das freigegebene Szenenmanifest liegt in der lokalen Projektakte.", manifestPath);
                return;
            }

            // Inventor-COM wird im WPF-STA-Kontext ausgeführt. Ein Task.Run würde
            // die COM-Automation in einen MTA-Thread verschieben und kann dort
            // je nach Inventor-Version zu instabilen Objektfehlern führen.
            var execution = ExecuteInventorManifest(manifest, projectRoot);
            Post(id, true, execution.Ok, execution.Message, manifestPath);
        }
        catch (Exception exception)
        {
            Post(id, inventor, false, $"Die lokale CAD-Übergabe konnte nicht ausgeführt werden: {exception.Message}", null);
        }
    }

    private static ExecutionResult ExecuteInventorManifest(JsonElement manifest, string projectRoot)
    {
        var cadRoot = Path.Combine(projectRoot, "CAD", "Inventor");
        Directory.CreateDirectory(cadRoot);
        var logRoot = Path.Combine(projectRoot, "_automation", "inventor", "logs");
        Directory.CreateDirectory(logRoot);
        var logPath = Path.Combine(logRoot, $"execution-{DateTime.UtcNow:yyyyMMdd-HHmmss}.log");

        try
        {
            var inventorType = Type.GetTypeFromProgID("Inventor.Application")
                ?? throw new InvalidOperationException("Die Inventor-COM-Schnittstelle wurde nicht registriert.");
            dynamic inventor = Activator.CreateInstance(inventorType)
                ?? throw new InvalidOperationException("Inventor konnte über die lokale COM-Schnittstelle nicht gestartet werden.");
            inventor.Visible = true;

            var safeProject = SanitizeFileName(manifest.GetProperty("projectName").GetString() ?? "Konstruktionsprojekt");
            var skeletonPath = Path.Combine(cadRoot, SanitizeFileName(manifest.GetProperty("mainSkeleton").GetString() ?? $"{safeProject}_Skeleton.ipt"));
            var createdParts = new List<string>();
            CreatePartDocument(inventor, skeletonPath, 100.0, 100.0, 10.0);
            createdParts.Add(skeletonPath);

            if (manifest.TryGetProperty("modules", out var modules) && modules.ValueKind == JsonValueKind.Array)
            {
                foreach (var module in modules.EnumerateArray())
                {
                    var fileName = module.TryGetProperty("suggestedFileName", out var name) ? name.GetString() : null;
                    if (string.IsNullOrWhiteSpace(fileName)) continue;
                    var partPath = Path.Combine(cadRoot, SanitizeFileName(fileName));
                    CreatePartDocument(inventor, partPath, 50.0, 50.0, 10.0);
                    createdParts.Add(partPath);
                }
            }

            var assemblyPath = Path.Combine(cadRoot, $"{safeProject}.iam");
            CreateAssemblyDocument(inventor, assemblyPath, createdParts);
            File.WriteAllText(logPath, $"UTC={DateTime.UtcNow:O}\nstatus=created\nskeleton={skeletonPath}\nassembly={assemblyPath}\nparts={createdParts.Count}\n");
            return new ExecutionResult(true, $"Inventor wurde gestartet und hat {createdParts.Count} Bauteildokumente sowie die Baugruppe erzeugt. Projektakte: {cadRoot}");
        }
        catch (Exception exception)
        {
            File.WriteAllText(logPath, $"UTC={DateTime.UtcNow:O}\nstatus=failed\nerror={exception}\n");
            return new ExecutionResult(false, $"Inventor wurde geöffnet, die Bauteilerzeugung ist aber fehlgeschlagen. Details liegen im lokalen Ausführungsprotokoll: {logPath}");
        }
    }

    private static string ResolveProjectRoot(JsonElement manifest, string safeName)
    {
        var fallback = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments), "Konstruktionsprogramm Projekte", safeName);
        if (!manifest.TryGetProperty("projectFolder", out var folderElement)) return fallback;
        var configured = folderElement.GetString();
        if (string.IsNullOrWhiteSpace(configured) || !Path.IsPathRooted(configured)) return fallback;
        var full = Path.GetFullPath(configured);
        return full.Contains("..", StringComparison.Ordinal) ? fallback : full;
    }

    private static void CreatePartDocument(dynamic inventor, string path, double width, double height, double depth)
    {
        dynamic part = inventor.Documents.Add(InventorPartDocument, Type.Missing, true);
        dynamic definition = part.ComponentDefinition;
        dynamic sketch = definition.Sketches.Add(definition.WorkPlanes[3]);
        dynamic geometry = inventor.TransientGeometry;
        sketch.SketchLines.AddAsTwoPointRectangle(geometry.CreatePoint2d(0, 0), geometry.CreatePoint2d(width / 10.0, height / 10.0));
        dynamic profile = sketch.Profiles.AddForSolid();
        definition.Features.ExtrudeFeatures.AddByDistanceExtent(profile, depth / 10.0, 0, 1, 0.0);
        part.SaveAs(path, false);
        part.Close(true);
        ReleaseCom(part);
    }

    private static void CreateAssemblyDocument(dynamic inventor, string path, IEnumerable<string> parts)
    {
        dynamic assembly = inventor.Documents.Add(InventorAssemblyDocument, Type.Missing, true);
        dynamic occurrences = assembly.ComponentDefinition.Occurrences;
        dynamic matrix = inventor.TransientGeometry.CreateMatrix();
        foreach (var part in parts) occurrences.Add(part, matrix);
        assembly.SaveAs(path, false);
        assembly.Close(true);
        ReleaseCom(assembly);
    }

    private static void ReleaseCom(object value)
    {
        if (Marshal.IsComObject(value)) Marshal.FinalReleaseComObject(value);
    }

    private void Post(string? id, bool inventor, bool ok, string message, string? manifestPath)
    {
        _webView?.PostWebMessageAsJson(JsonSerializer.Serialize(new { type = inventor ? "inventor-launch-response" : "three-ds-max-launch-response", id, ok, message, manifestPath }));
    }

    private static string? FindInventorExecutable()
    {
        var candidates = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2026", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2025", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2024", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2023", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Autodesk", "Inventor 2025", "Bin", "Inventor.exe"),
        };
        foreach (var candidate in candidates) if (File.Exists(candidate)) return candidate;
        foreach (var uninstallPath in new[] { @"Software\Microsoft\Windows\CurrentVersion\Uninstall", @"Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall" })
        {
            using var root = Registry.LocalMachine.OpenSubKey(uninstallPath);
            if (root is null) continue;
            foreach (var name in root.GetSubKeyNames())
            {
                using var key = root.OpenSubKey(name);
                var displayName = key?.GetValue("DisplayName") as string;
                if (displayName?.Contains("Inventor", StringComparison.OrdinalIgnoreCase) != true) continue;
                var installLocation = key?.GetValue("InstallLocation") as string;
                if (!string.IsNullOrWhiteSpace(installLocation))
                {
                    var candidate = Path.Combine(installLocation, "Bin", "Inventor.exe");
                    if (File.Exists(candidate)) return candidate;
                }
            }
        }
        return null;
    }

    private static string? FindThreeDsMaxExecutable()
    {
        var candidates = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "3ds Max 2026", "3dsmax.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "3ds Max 2025", "3dsmax.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "3ds Max 2024", "3dsmax.exe"),
        };
        foreach (var candidate in candidates) if (File.Exists(candidate)) return candidate;
        return null;
    }

    private static string SanitizeFileName(string value)
    {
        var result = value.Trim();
        foreach (var character in Path.GetInvalidFileNameChars()) result = result.Replace(character, '_');
        return string.IsNullOrWhiteSpace(result) ? "Konstruktionsprojekt" : result;
    }

    public void Dispose()
    {
        if (_webView is not null) _webView.WebMessageReceived -= OnWebMessageReceived;
    }

    private sealed record ExecutionResult(bool Ok, string Message);
}
