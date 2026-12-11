using System;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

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

    public void Register(CoreWebView2 webView)
    {
        webView.AddWebResourceRequestedFilter(
            $"{MainWindow.LocalOrigin}{ProxyPrefix}/*",
            CoreWebView2WebResourceContext.All);
        webView.WebResourceRequested += OnWebResourceRequested;
    }

    private async void OnWebResourceRequested(
        object? sender,
        CoreWebView2WebResourceRequestedEventArgs eventArgs)
    {
        if (!eventArgs.Request.Uri.StartsWith(
                $"{MainWindow.LocalOrigin}{ProxyPrefix}/",
                StringComparison.OrdinalIgnoreCase))
        {
            return;
        }

        var environment = (sender as CoreWebView2)?.Environment;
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
        if (relativePath is not "/api/tags" and not "/api/chat")
        {
            return CreateJsonResponse(environment, HttpStatusCode.NotFound, "Der lokale KI-Endpunkt ist nicht freigegeben.");
        }

        if (relativePath == "/api/tags" && !request.Method.Equals("GET", StringComparison.OrdinalIgnoreCase))
        {
            return CreateJsonResponse(environment, HttpStatusCode.MethodNotAllowed, "Für die Modellliste ist nur GET erlaubt.");
        }

        if (relativePath == "/api/chat" && !request.Method.Equals("POST", StringComparison.OrdinalIgnoreCase))
        {
            return CreateJsonResponse(environment, HttpStatusCode.MethodNotAllowed, "Für den lokalen Chat ist nur POST erlaubt.");
        }

        try
        {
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
            return CreateJsonResponse(environment, HttpStatusCode.GatewayTimeout, "Ollama hat innerhalb des Zeitlimits nicht geantwortet.");
        }
        catch (HttpRequestException)
        {
            return CreateJsonResponse(environment, HttpStatusCode.BadGateway, "Ollama ist lokal nicht erreichbar. Bitte Ollama über den Installationsdialog prüfen.");
        }
        catch (IOException)
        {
            return CreateJsonResponse(environment, HttpStatusCode.BadGateway, "Die lokale Ollama-Anfrage konnte nicht gelesen werden.");
        }
    }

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
            $"Access-Control-Allow-Origin: {MainWindow.LocalOrigin}",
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
    }
}
