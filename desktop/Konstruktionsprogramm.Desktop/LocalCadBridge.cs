using System;
using System.Diagnostics;
using System.IO;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace Konstruktionsprogramm.Desktop;

/// <summary>
/// Lokale, manifestgebundene Übergabe an Autodesk Inventor.
/// Es wird nur die erkannte Inventor-Anwendung gestartet; beliebige Shell-Aufrufe
/// oder freie Argumente sind nicht erlaubt.
/// </summary>
public sealed class LocalCadBridge : IDisposable
{
    private CoreWebView2? _webView;

    public void Register(CoreWebView2 webView)
    {
        _webView = webView;
        webView.WebMessageReceived += OnWebMessageReceived;
    }

    private async void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs eventArgs)
    {
        try
        {
            using var document = JsonDocument.Parse(eventArgs.WebMessageAsJson);
            var root = document.RootElement;
            if (!root.TryGetProperty("type", out var type)
                || !string.Equals(type.GetString(), "inventor-launch", StringComparison.Ordinal)) return;

            var id = root.TryGetProperty("id", out var idElement) ? idElement.GetString() : null;
            var projectName = root.TryGetProperty("projectName", out var projectElement)
                ? projectElement.GetString() : "Konstruktionsprojekt";
            if (!root.TryGetProperty("manifest", out var manifest))
            {
                Post(id, false, "Das Inventor-Manifest fehlt.", null);
                return;
            }

            var safeName = SanitizeFileName(projectName ?? "Konstruktionsprojekt");
            var projectRoot = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments),
                "Konstruktionsprogramm Projekte",
                safeName);
            var automationRoot = Path.Combine(projectRoot, "_automation", "inventor");
            Directory.CreateDirectory(automationRoot);
            var manifestPath = Path.Combine(automationRoot, $"{safeName}-inventor-handoff.json");
            await File.WriteAllTextAsync(manifestPath, manifest.GetRawText());

            var inventorExecutable = FindInventorExecutable();
            if (inventorExecutable is null)
            {
                Post(id, false, "Autodesk Inventor wurde nicht gefunden. Bitte die Inventor-Installation prüfen.", manifestPath);
                return;
            }

            Process.Start(new ProcessStartInfo
            {
                FileName = inventorExecutable,
                UseShellExecute = true,
                WorkingDirectory = Path.GetDirectoryName(inventorExecutable) ?? AppContext.BaseDirectory,
            });
            Post(id, true, "Inventor wurde gestartet. Das freigegebene Manifest liegt in der lokalen Projektakte.", manifestPath);
        }
        catch (Exception exception) when (exception is JsonException or IOException or UnauthorizedAccessException or InvalidOperationException)
        {
            Post(null, false, $"Die lokale Inventor-Übergabe konnte nicht gestartet werden: {exception.Message}", null);
        }
    }

    private void Post(string? id, bool ok, string message, string? manifestPath)
    {
        _webView?.PostWebMessageAsJson(JsonSerializer.Serialize(new
        {
            type = "inventor-launch-response",
            id,
            ok,
            message,
            manifestPath,
        }));
    }

    private static string? FindInventorExecutable()
    {
        var candidates = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2025", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2024", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Autodesk", "Inventor 2023", "Bin", "Inventor.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Autodesk", "Inventor 2025", "Bin", "Inventor.exe"),
        };
        foreach (var candidate in candidates) if (File.Exists(candidate)) return candidate;

        foreach (var uninstallPath in new[]
        {
            @"Software\Microsoft\Windows\CurrentVersion\Uninstall",
            @"Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall",
        })
        {
            using var root = Registry.LocalMachine.OpenSubKey(uninstallPath);
            if (root is null) continue;
            foreach (var name in root.GetSubKeyNames())
            {
                using var key = root.OpenSubKey(name);
                var displayName = key?.GetValue("DisplayName") as string;
                if (displayName?.Contains("Inventor", StringComparison.OrdinalIgnoreCase) != true) continue;
                var installLocation = key.GetValue("InstallLocation") as string;
                if (string.IsNullOrWhiteSpace(installLocation)) continue;
                var candidate = Path.Combine(installLocation, "Bin", "Inventor.exe");
                if (File.Exists(candidate)) return candidate;
            }
        }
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
}
