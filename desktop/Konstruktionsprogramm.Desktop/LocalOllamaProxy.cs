using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace Konstruktionsprogramm.Desktop;

/// <summary>
/// Durchgereicht werden ausschließlich die beiden für den lokalen KI-Dialog
/// benötigten Ollama-Endpunkte. Der Zielhost ist fest auf Loopback begrenzt.
/// </summary>
public sealed class LocalOllamaProxy : IDisposable
{
    public const string ProxyPrefix = "/api/local-ai/ollama";
    private const string LoopbackBaseUrl = "http://127.0.0.1:11434";
    private readonly HttpClient _httpClient = new(new SocketsHttpHandler
    {
        ConnectTimeout = TimeSpan.FromSeconds(3),
        UseProxy = false,
        PooledConnectionLifetime = TimeSpan.FromMinutes(2),
    })
    {
        Timeout = TimeSpan.FromSeconds(120),
    };
    private readonly SemaphoreSlim _ollamaStartLock = new(1, 1);
    private CoreWebView2? _webView;
    private Process? _ollamaProcess;
    private string? _ollamaExecutable;

    public void Register(CoreWebView2 webView)
    {
        _webView = webView;
        // Nur die beiden bekannten lokalen virtuellen Hosts werden registriert.
        // Der Pfad wird bewusst nicht in den WebView2-Filter eingebaut, weil
        // unterschiedliche Runtimeversionen Pfad-Wildcards unterschiedlich
        // behandeln. ForwardAsync erzwingt danach weiterhin den exakten
        // Ollama-Prefix und ausschließlich die drei Allowlist-Routen.
        webView.AddWebResourceRequestedFilter(
            $"{MainWindow.LocalOrigin}/*",
            CoreWebView2WebResourceContext.All);
        webView.AddWebResourceRequestedFilter(
            "https://appassets.example/*",
            CoreWebView2WebResourceContext.All);
        webView.WebResourceRequested += OnWebResourceRequested;
    }

    private async void OnWebResourceRequested(
        object? sender,
        CoreWebView2WebResourceRequestedEventArgs eventArgs)
    {
        if (!Uri.TryCreate(eventArgs.Request.Uri, UriKind.Absolute, out var requestUri)
            || !IsKnownLocalHost(requestUri.Host)
            || !requestUri.AbsolutePath.StartsWith($"{ProxyPrefix}/", StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        var environment = _webView?.Environment;
        if (environment is null)
        {
            return;
        }

        using var deferral = eventArgs.GetDeferral();
        eventArgs.Response = await ForwardAsync(environment, eventArgs.Request);
    }

    private async Task<CoreWebView2WebResourceResponse> ForwardAsync(
        CoreWebView2Environment environment,
        CoreWebView2WebResourceRequest request)
    {
        if (request.Method.Equals("OPTIONS", StringComparison.OrdinalIgnoreCase))
        {
            return CreateResponse(environment, Array.Empty<byte>(), HttpStatusCode.NoContent, "No Content");
        }

        var uri = new Uri(request.Uri);
        var relativePath = uri.AbsolutePath[ProxyPrefix.Length..];
        if (relativePath is not "/api/health" and not "/api/tags" and not "/api/chat")
        {
            return CreateJsonResponse(environment, HttpStatusCode.NotFound, "Der lokale KI-Endpunkt ist nicht freigegeben.");
        }

        if ((relativePath is "/api/health" or "/api/tags") && !request.Method.Equals("GET", StringComparison.OrdinalIgnoreCase))
        {
            return CreateJsonResponse(environment, HttpStatusCode.MethodNotAllowed, "Für den lokalen Gesundheitscheck und die Modellliste ist nur GET erlaubt.");
        }

        if (relativePath == "/api/chat" && !request.Method.Equals("POST", StringComparison.OrdinalIgnoreCase))
        {
            return CreateJsonResponse(environment, HttpStatusCode.MethodNotAllowed, "Für den lokalen Chat ist nur POST erlaubt.");
        }

        try
        {
            if (relativePath == "/api/health")
            {
                return CreateResponse(
                    environment,
                    Encoding.UTF8.GetBytes("{\"bridge\":true,\"target\":\"127.0.0.1:11434\"}"),
                    HttpStatusCode.OK,
                    "Bridge OK");
            }

            await EnsureOllamaProcessAsync();

            using var outgoing = new HttpRequestMessage(
                new HttpMethod(request.Method),
                $"{LoopbackBaseUrl}{relativePath}");

            if (relativePath == "/api/chat")
            {
                if (request.Content is null)
                {
                    return CreateJsonResponse(environment, HttpStatusCode.BadRequest, "Die Chat-Anfrage enthält keinen Inhalt.");
                }

                outgoing.Content = new StreamContent(request.Content);
                outgoing.Content.Headers.ContentType = new MediaTypeHeaderValue("application/json");
            }

            using var response = await _httpClient.SendAsync(
                outgoing,
                HttpCompletionOption.ResponseHeadersRead);
            var body = await response.Content.ReadAsByteArrayAsync();
            var contentType = response.Content.Headers.ContentType?.ToString()
                ?? "application/json; charset=utf-8";
            return CreateResponse(environment, body, response.StatusCode, response.ReasonPhrase ?? "Ollama", contentType);
        }
        catch (TaskCanceledException)
        {
            return CreateJsonResponse(environment, HttpStatusCode.GatewayTimeout, "Ollama hat innerhalb des Zeitlimits nicht geantwortet. Ziel: 127.0.0.1:11434.");
        }
        catch (HttpRequestException exception)
        {
            var message = _ollamaExecutable is null
                ? "Ollama ist auf diesem Rechner nicht installiert oder wurde vom Installer nicht erkannt."
                : $"Ollama ist installiert, aber der lokale Dienst antwortet noch nicht. Technischer Grund: {exception.Message}";
            return CreateJsonResponse(environment, HttpStatusCode.BadGateway, message);
        }
        catch (IOException exception)
        {
            return CreateJsonResponse(environment, HttpStatusCode.BadGateway, $"Die lokale Ollama-Anfrage konnte nicht gelesen werden. Technischer Grund: {exception.Message}");
        }
    }

    private async Task EnsureOllamaProcessAsync()
    {
        await _ollamaStartLock.WaitAsync();
        try
        {
            if (await IsOllamaReachableAsync()) return;

            _ollamaExecutable = FindOllamaExecutable();
            if (_ollamaExecutable is null) return;

            // Nur die bekannte, lokale Ollama-Anwendung darf gestartet werden;
            // es wird keine Shell und kein frei formulierter Befehl verwendet.
            if (_ollamaProcess is null || _ollamaProcess.HasExited)
            {
                var startInfo = new ProcessStartInfo
                {
                    FileName = _ollamaExecutable,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden,
                    WorkingDirectory = Path.GetDirectoryName(_ollamaExecutable) ?? AppContext.BaseDirectory,
                };
                startInfo.ArgumentList.Add("serve");
                startInfo.Environment["OLLAMA_HOST"] = "127.0.0.1:11434";
                _ollamaProcess = Process.Start(startInfo);
            }

            // Der Dienst kann beim ersten Start mehrere Sekunden benötigen.
            // Es wird ausschließlich der feste Loopback-Endpunkt geprüft.
            for (var attempt = 0; attempt < 15; attempt++)
            {
                if (await IsOllamaReachableAsync()) return;
                await Task.Delay(TimeSpan.FromSeconds(1));
            }
        }
        catch (Exception exception) when (exception is InvalidOperationException or System.ComponentModel.Win32Exception or UnauthorizedAccessException)
        {
            _ollamaExecutable = null;
            _ollamaProcess = null;
        }
        finally
        {
            _ollamaStartLock.Release();
        }
    }

    private async Task<bool> IsOllamaReachableAsync()
    {
        using var cancellation = new CancellationTokenSource(TimeSpan.FromSeconds(2));
        try
        {
            using var response = await _httpClient.GetAsync(
                $"{LoopbackBaseUrl}/api/tags",
                HttpCompletionOption.ResponseHeadersRead,
                cancellation.Token);
            return true;
        }
        catch (HttpRequestException)
        {
            return false;
        }
        catch (TaskCanceledException)
        {
            return false;
        }
    }

    private static string? FindOllamaExecutable()
    {
        foreach (var process in Process.GetProcessesByName("ollama"))
        {
            try
            {
                var runningPath = process.MainModule?.FileName;
                if (!string.IsNullOrWhiteSpace(runningPath) && File.Exists(runningPath)) return runningPath;
            }
            catch (System.ComponentModel.Win32Exception)
            {
                // Der Pfad eines Prozesses kann ohne erhöhte Rechte nicht lesbar sein.
            }
            finally
            {
                process.Dispose();
            }
        }

        var candidates = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Ollama", "ollama.exe"),
        };
        foreach (var candidate in candidates)
        {
            if (File.Exists(candidate)) return candidate;
        }

        var path = Environment.GetEnvironmentVariable("PATH") ?? string.Empty;
        foreach (var directory in path.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
        {
            var candidate = Path.Combine(directory.Trim(), "ollama.exe");
            if (File.Exists(candidate)) return candidate;
        }

        foreach (var uninstallRoot in new[]
        {
            Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall"),
            Registry.LocalMachine.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall"),
            Registry.LocalMachine.OpenSubKey(@"Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall"),
        })
        {
            if (uninstallRoot is null) continue;
            using (uninstallRoot)
            {
                foreach (var keyName in uninstallRoot.GetSubKeyNames())
                {
                    using var key = uninstallRoot.OpenSubKey(keyName);
                    var displayName = key?.GetValue("DisplayName") as string;
                    if (displayName?.Contains("Ollama", StringComparison.OrdinalIgnoreCase) != true) continue;
                    var installLocation = key.GetValue("InstallLocation") as string;
                    if (string.IsNullOrWhiteSpace(installLocation)) continue;
                    var candidate = Path.Combine(installLocation, "ollama.exe");
                    if (File.Exists(candidate)) return candidate;
                }
            }
        }

        return null;
    }

    private static bool IsKnownLocalHost(string host) =>
        host.Equals("app.konstruktionsprogramm.local", StringComparison.OrdinalIgnoreCase)
        || host.Equals("appassets.example", StringComparison.OrdinalIgnoreCase);

    private static CoreWebView2WebResourceResponse CreateJsonResponse(
        CoreWebView2Environment environment,
        HttpStatusCode statusCode,
        string message)
    {
        var json = $"{{\"error\":{System.Text.Json.JsonSerializer.Serialize(message)}}}";
        return CreateResponse(
            environment,
            Encoding.UTF8.GetBytes(json),
            statusCode,
            statusCode.ToString(),
            "application/json; charset=utf-8");
    }

    private static CoreWebView2WebResourceResponse CreateResponse(
        CoreWebView2Environment environment,
        byte[] body,
        HttpStatusCode statusCode,
        string reasonPhrase,
        string contentType = "application/json; charset=utf-8")
    {
        var headers = string.Join(
            "\r\n",
            $"Content-Type: {contentType}",
            // Die Bridge akzeptiert ausschließlich die beiden bekannten lokalen
            // WebView2-Hosts. Ein Wildcard-Origin ist hier auf diesen lokalen,
            // nicht credential-basierten Proxy begrenzt und verhindert, dass ein
            // historischer Host-Mismatch eine gültige lokale Antwort als
            // Browser-Netzwerkfehler erscheinen lässt.
            "Access-Control-Allow-Origin: *",
            "Access-Control-Allow-Methods: GET, POST, OPTIONS",
            "Access-Control-Allow-Headers: Content-Type",
            "Cache-Control: no-store",
            "Vary: Origin");
        return environment.CreateWebResourceResponse(
            new MemoryStream(body),
            (int)statusCode,
            reasonPhrase,
            headers);
    }

    public void Dispose()
    {
        _httpClient.Dispose();
        _ollamaStartLock.Dispose();
    }
}
