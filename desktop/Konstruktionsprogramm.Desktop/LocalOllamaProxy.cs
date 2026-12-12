using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

namespace Konstruktionsprogramm.Desktop;

/// <summary>
/// Lokale Ollama-Kommunikation über die typisierte WebView2-Nachrichtenbrücke.
/// Es werden ausschließlich die freigegebenen lokalen Endpunkte weitergereicht.
/// </summary>
public sealed class LocalOllamaProxy : IDisposable
{
    public const string ProxyPrefix = "/api/local-ai/ollama";
    private const string LoopbackBaseUrl = "http://127.0.0.1:11434";
    private const string WhisperLoopbackBaseUrl = "http://127.0.0.1:8178";
    private const int MaxWhisperAudioBytes = 16 * 1024 * 1024;
    private static readonly TimeSpan WhisperRequestTimeout = TimeSpan.FromSeconds(12);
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
    private readonly SemaphoreSlim _whisperStartLock = new(1, 1);
    private CoreWebView2? _webView;
    private Process? _ollamaProcess;
    private string? _ollamaExecutable;
    private Process? _whisperProcess;
    private string? _whisperExecutable;
    private bool _whisperModelMissing;

    public void Register(CoreWebView2 webView)
    {
        _webView = webView;
        webView.WebMessageReceived += OnWebMessageReceived;
    }

    private async void OnWebMessageReceived(object? sender, CoreWebView2WebMessageReceivedEventArgs eventArgs)
    {
        string? requestId = null;
        var responseType = "local-ai-response";
        try
        {
            using var document = JsonDocument.Parse(eventArgs.WebMessageAsJson);
            var root = document.RootElement;
            if (!root.TryGetProperty("type", out var type)) return;
            var requestType = type.GetString();
            if (string.Equals(requestType, "local-whisper-request", StringComparison.Ordinal))
            {
                responseType = "local-whisper-response";
            }
            else if (!string.Equals(requestType, "local-ai-request", StringComparison.Ordinal)) return;

            requestId = root.TryGetProperty("id", out var idElement) ? idElement.GetString() : null;
            var method = root.TryGetProperty("method", out var methodElement) ? methodElement.GetString() : null;
            var path = root.TryGetProperty("path", out var pathElement) ? pathElement.GetString() : null;
            var body = root.TryGetProperty("body", out var bodyElement) && bodyElement.ValueKind != JsonValueKind.Null
                ? bodyElement.GetRawText()
                : null;
            var result = responseType == "local-whisper-response"
                ? await HandleWhisperRequestAsync(body)
                : await HandleRequestAsync(method ?? string.Empty, path ?? string.Empty, body);
            PostResponse(responseType, requestId, result.StatusCode, result.Body);
        }
        catch (JsonException exception)
        {
            PostResponse(responseType, requestId, (int)HttpStatusCode.BadRequest, JsonSerializer.Serialize(new { error = $"Ungültige lokale KI-Anfrage: {exception.Message}" }));
        }
        catch (Exception exception) when (exception is InvalidOperationException or ObjectDisposedException)
        {
            PostResponse(responseType, requestId, (int)HttpStatusCode.InternalServerError, JsonSerializer.Serialize(new { error = $"Die lokale KI-Brücke konnte die Anfrage nicht verarbeiten: {exception.Message}" }));
        }
        catch (Exception exception)
        {
            // Jede gültige Anfrage erhält eine Antwort mit derselben ID. Ohne
            // diese Korrelation wartet der React-Client bis zu seinem Timeout,
            // obwohl die native Bridge den Fehler bereits kennt.
            PostResponse(responseType, requestId, (int)HttpStatusCode.InternalServerError, JsonSerializer.Serialize(new { error = $"Unerwarteter Fehler der lokalen KI-Brücke: {exception.Message}" }));
        }
    }

    private void PostResponse(string responseType, string? id, int statusCode, string body)
    {
        _webView?.PostWebMessageAsJson(JsonSerializer.Serialize(new
        {
            type = responseType,
            id,
            statusCode,
            ok = statusCode is >= 200 and < 300,
            body,
        }));
    }

    private async Task<BridgeResult> HandleWhisperRequestAsync(string? body)
    {
        if (string.IsNullOrWhiteSpace(body)) return Error(HttpStatusCode.BadRequest, "Die Whisper-Anfrage enthält keine Audiodaten.");

        try
        {
            using var document = JsonDocument.Parse(body);
            var root = document.RootElement;
            var encodedAudio = root.TryGetProperty("audioBase64", out var audioElement)
                ? audioElement.GetString()
                : null;
            if (string.IsNullOrWhiteSpace(encodedAudio)) return Error(HttpStatusCode.BadRequest, "Die Whisper-Anfrage enthält keine Base64-Audiodaten.");

            byte[] audio;
            try
            {
                audio = Convert.FromBase64String(encodedAudio);
            }
            catch (FormatException)
            {
                return Error(HttpStatusCode.BadRequest, "Die Whisper-Audiodaten sind nicht gültig codiert.");
            }

            if (audio.Length == 0) return Error(HttpStatusCode.BadRequest, "Die Whisper-Audiodatei ist leer.");
            if (audio.Length > MaxWhisperAudioBytes) return Error(HttpStatusCode.RequestEntityTooLarge, "Die Whisper-Audiodatei ist größer als 16 MB.");

            var language = root.TryGetProperty("language", out var languageElement)
                ? languageElement.GetString()
                : "de";
            var transcriptionPrompt = root.TryGetProperty("transcriptionPrompt", out var promptElement)
                ? promptElement.GetString()
                : null;
            var temperature = root.TryGetProperty("temperature", out var temperatureElement) && temperatureElement.ValueKind == JsonValueKind.Number
                ? temperatureElement.GetRawText()
                : "0";
            using var form = new MultipartFormDataContent();
            using var audioContent = new ByteArrayContent(audio);
            audioContent.Headers.ContentType = new MediaTypeHeaderValue("audio/wav");
            form.Add(audioContent, "file", "konstruktionsauftrag.wav");
            form.Add(new StringContent(string.IsNullOrWhiteSpace(language) ? "de" : language), "language");
            if (!string.IsNullOrWhiteSpace(transcriptionPrompt)) form.Add(new StringContent(transcriptionPrompt), "prompt");
            form.Add(new StringContent(temperature), "temperature");

            await EnsureWhisperProcessAsync();
            var response = await SendWhisperRequestAsync("/transcribe", form);
            if (response.StatusCode == (int)HttpStatusCode.NotFound && _whisperExecutable is not null)
            {
                // whisper.cpp uses /inference while the packaged Whisper host uses
                // /transcribe. Both are local-only and use the same multipart file.
                form.Dispose();
                using var fallbackForm = new MultipartFormDataContent();
                using var fallbackAudio = new ByteArrayContent(audio);
                fallbackAudio.Headers.ContentType = new MediaTypeHeaderValue("audio/wav");
                fallbackForm.Add(fallbackAudio, "file", "konstruktionsauftrag.wav");
                fallbackForm.Add(new StringContent(string.IsNullOrWhiteSpace(language) ? "de" : language), "language");
                if (!string.IsNullOrWhiteSpace(transcriptionPrompt)) fallbackForm.Add(new StringContent(transcriptionPrompt), "prompt");
                fallbackForm.Add(new StringContent(temperature), "temperature");
                response = await SendWhisperRequestAsync("/inference", fallbackForm);
            }
            return response;
        }
        catch (JsonException exception)
        {
            return Error(HttpStatusCode.BadRequest, $"Ungültige Whisper-Anfrage: {exception.Message}");
        }
        catch (TaskCanceledException)
        {
            return Error(HttpStatusCode.GatewayTimeout, "Der lokale Whisper-Dienst hat innerhalb des Zeitlimits nicht geantwortet. Ziel: 127.0.0.1:8178.");
        }
        catch (HttpRequestException exception)
        {
            var reason = _whisperExecutable is null
                ? "Keine erlaubte lokale Whisper-Runtime wurde gefunden. Der Installer erwartet whisper-server.exe, whisper.cpp.exe oder den mitgelieferten Konstruktionsprogramm-Whisper-Host."
                : _whisperModelMissing
                    ? "Die erkannte Whisper-Runtime hat kein lokales Modell im vorgesehenen Modelleordner."
                : $"Die erkannte Whisper-Runtime antwortet nicht. Technischer Grund: {exception.Message}";
            return Error(HttpStatusCode.BadGateway, $"Der lokale Whisper-Dienst ist nicht erreichbar. {reason} Ziel: 127.0.0.1:8178.");
        }
    }

    private async Task<BridgeResult> SendWhisperRequestAsync(string endpoint, MultipartFormDataContent form)
    {
        using var cancellation = new CancellationTokenSource(WhisperRequestTimeout);
        using var request = new HttpRequestMessage(HttpMethod.Post, $"{WhisperLoopbackBaseUrl}{endpoint}") { Content = form };
        using var response = await _httpClient.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancellation.Token);
        var responseBody = await response.Content.ReadAsStringAsync();
        return new BridgeResult((int)response.StatusCode, responseBody);
    }

    private async Task EnsureWhisperProcessAsync()
    {
        await _whisperStartLock.WaitAsync();
        try
        {
            if (await IsWhisperReachableAsync()) return;
            _whisperExecutable = FindWhisperExecutable();
            if (_whisperExecutable is null) return;
            var model = FindWhisperModel(_whisperExecutable);
            _whisperModelMissing = model is null && !Path.GetFileName(_whisperExecutable).Equals("Konstruktionsprogramm.WhisperHost.exe", StringComparison.OrdinalIgnoreCase);
            if (_whisperModelMissing) return;

            if (_whisperProcess is null || _whisperProcess.HasExited)
            {
                var startInfo = new ProcessStartInfo
                {
                    FileName = _whisperExecutable,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden,
                    WorkingDirectory = Path.GetDirectoryName(_whisperExecutable) ?? AppContext.BaseDirectory,
                };
                // Only fixed, allowlisted arguments are used. A model must already
                // exist locally; no network download and no arbitrary command is run.
                startInfo.ArgumentList.Add("--host");
                startInfo.ArgumentList.Add("127.0.0.1");
                startInfo.ArgumentList.Add("--port");
                startInfo.ArgumentList.Add("8178");
                if (model is not null)
                {
                    startInfo.ArgumentList.Add("-m");
                    startInfo.ArgumentList.Add(model);
                }
                _whisperProcess = Process.Start(startInfo);
            }

            for (var attempt = 0; attempt < 15; attempt++)
            {
                if (await IsWhisperReachableAsync()) return;
                await Task.Delay(TimeSpan.FromSeconds(1));
            }
        }
        catch (Exception exception) when (exception is InvalidOperationException or System.ComponentModel.Win32Exception or UnauthorizedAccessException)
        {
            _whisperExecutable = null;
            _whisperProcess = null;
        }
        finally
        {
            _whisperStartLock.Release();
        }
    }

    private async Task<bool> IsWhisperReachableAsync()
    {
        using var cancellation = new CancellationTokenSource(TimeSpan.FromSeconds(2));
        try
        {
            using var response = await _httpClient.GetAsync($"{WhisperLoopbackBaseUrl}/health", HttpCompletionOption.ResponseHeadersRead, cancellation.Token);
            return response.IsSuccessStatusCode;
        }
        catch (HttpRequestException) { return false; }
        catch (TaskCanceledException) { return false; }
    }

    private static string? FindWhisperExecutable()
    {
        foreach (var processName in new[] { "Konstruktionsprogramm.WhisperHost", "whisper-server", "whisper.cpp", "whisper" })
        {
            foreach (var process in Process.GetProcessesByName(processName))
            {
                try
                {
                    var runningPath = process.MainModule?.FileName;
                    if (!string.IsNullOrWhiteSpace(runningPath) && File.Exists(runningPath)) return runningPath;
                }
                catch (System.ComponentModel.Win32Exception) { }
                finally { process.Dispose(); }
            }
        }

        var roots = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Konstruktionsprogramm", "Whisper"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "Konstruktionsprogramm", "Whisper"),
            Path.Combine(AppContext.BaseDirectory, "whisper"),
        };
        var names = new[] { "Konstruktionsprogramm.WhisperHost.exe", "whisper-server.exe", "whisper.cpp.exe" };
        foreach (var root in roots)
        foreach (var name in names)
        {
            var candidate = Path.Combine(root, name);
            if (File.Exists(candidate)) return candidate;
        }
        return null;
    }

    private static string? FindWhisperModel(string executable)
    {
        var root = Path.GetDirectoryName(executable) ?? AppContext.BaseDirectory;
        foreach (var name in new[] { "ggml-base.bin", "ggml-medium.bin", "ggml-small.bin", "base.bin", "medium.bin" })
        {
            var candidate = Path.Combine(root, "models", name);
            if (File.Exists(candidate)) return candidate;
        }
        return null;
    }

    private async Task<BridgeResult> HandleRequestAsync(string method, string path, string? body)
    {
        if (path is not "/api/health" and not "/api/tags" and not "/api/chat")
            return Error(HttpStatusCode.NotFound, "Der lokale KI-Endpunkt ist nicht freigegeben.");
        if ((path is "/api/health" or "/api/tags") && !method.Equals("GET", StringComparison.OrdinalIgnoreCase))
            return Error(HttpStatusCode.MethodNotAllowed, "Für diesen lokalen KI-Endpunkt ist nur GET erlaubt.");
        if (path == "/api/chat" && !method.Equals("POST", StringComparison.OrdinalIgnoreCase))
            return Error(HttpStatusCode.MethodNotAllowed, "Für den lokalen Chat ist nur POST erlaubt.");

        if (path == "/api/health")
            return Json(HttpStatusCode.OK, new { bridge = true, transport = "webview2-message", target = "127.0.0.1:11434" });

        try
        {
            await EnsureOllamaProcessAsync();
            using var outgoing = new HttpRequestMessage(new HttpMethod(method), $"{LoopbackBaseUrl}{path}");
            if (path == "/api/chat")
            {
                if (string.IsNullOrWhiteSpace(body)) return Error(HttpStatusCode.BadRequest, "Die Chat-Anfrage enthält keinen Inhalt.");
                outgoing.Content = new StringContent(body, Encoding.UTF8, "application/json");
            }

            using var response = await _httpClient.SendAsync(outgoing, HttpCompletionOption.ResponseHeadersRead);
            var responseBody = await response.Content.ReadAsStringAsync();
            return new BridgeResult((int)response.StatusCode, responseBody);
        }
        catch (TaskCanceledException)
        {
            return Error(HttpStatusCode.GatewayTimeout, "Ollama hat innerhalb des Zeitlimits nicht geantwortet. Ziel: 127.0.0.1:11434.");
        }
        catch (HttpRequestException exception)
        {
            var message = _ollamaExecutable is null
                ? "Ollama ist auf diesem Rechner nicht installiert oder wurde vom Installer nicht erkannt."
                : $"Ollama ist installiert, aber der lokale Dienst antwortet nicht. Technischer Grund: {exception.Message}";
            return Error(HttpStatusCode.BadGateway, message);
        }
        catch (IOException exception)
        {
            return Error(HttpStatusCode.BadGateway, $"Die lokale Ollama-Antwort konnte nicht gelesen werden. Technischer Grund: {exception.Message}");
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
            using var response = await _httpClient.GetAsync($"{LoopbackBaseUrl}/api/tags", HttpCompletionOption.ResponseHeadersRead, cancellation.Token);
            return response.IsSuccessStatusCode;
        }
        catch (HttpRequestException) { return false; }
        catch (TaskCanceledException) { return false; }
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
            catch (System.ComponentModel.Win32Exception) { }
            finally { process.Dispose(); }
        }

        var candidates = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs", "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Ollama", "ollama.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Ollama", "ollama.exe"),
        };
        foreach (var candidate in candidates) if (File.Exists(candidate)) return candidate;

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
            foreach (var keyName in uninstallRoot.GetSubKeyNames())
            {
                using var key = uninstallRoot.OpenSubKey(keyName);
                var displayName = key?.GetValue("DisplayName") as string;
                if (displayName?.Contains("Ollama", StringComparison.OrdinalIgnoreCase) != true) continue;
                var installLocation = key?.GetValue("InstallLocation") as string;
                if (string.IsNullOrWhiteSpace(installLocation)) continue;
                var candidate = Path.Combine(installLocation, "ollama.exe");
                if (File.Exists(candidate)) return candidate;
            }
        }
        return null;
    }

    private static BridgeResult Error(HttpStatusCode status, string message) =>
        new((int)status, JsonSerializer.Serialize(new { error = message }));

    private static BridgeResult Json(HttpStatusCode status, object value) =>
        new((int)status, JsonSerializer.Serialize(value));

    public void Dispose()
    {
        if (_webView is not null) _webView.WebMessageReceived -= OnWebMessageReceived;
        _httpClient.Dispose();
        _ollamaStartLock.Dispose();
        _whisperStartLock.Dispose();
        _ollamaProcess?.Dispose();
        _whisperProcess?.Dispose();
    }

    private sealed record BridgeResult(int StatusCode, string Body);
}
