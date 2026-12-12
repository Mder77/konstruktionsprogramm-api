using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using Microsoft.Web.WebView2.Core;

namespace Konstruktionsprogramm.Desktop;

public partial class MainWindow : Window
{
    private const string VirtualHostName = "app.konstruktionsprogramm.local";
    public const string LocalOrigin = "https://app.konstruktionsprogramm.local";
    private string _pendingRoute = "/";
    private bool _frontendReady;
    private LocalOllamaProxy? _localOllamaProxy;
    private LocalCadBridge? _localCadBridge;

    private static readonly IReadOnlyDictionary<string, string> ModuleNames = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        ["/"] = "Startarbeitsbereich",
        ["/projektchat"] = "Projektchat",
        ["/lokale-ki/verbinden"] = "Lokale KI verbinden",
        ["/skeleton-planer"] = "Struktur- und Skeleton-Planung",
        ["/verarbeitungsjournal"] = "Datei- und Verarbeitungsjournal",
        ["/kopierjournal"] = "Kopierjournal",
        ["/inventor-dialog"] = "Inventor-Dialog",
        ["/remote-queue"] = "Remote-Aufträge",
        ["/referenz-neuaufbau"] = "Referenz-Neuaufbau",
    };

    public MainWindow()
    {
        InitializeComponent();
        Loaded += OnLoaded;
        Closed += OnClosed;
    }

    private async void OnLoaded(object sender, RoutedEventArgs e)
    {
        try
        {
            var webRoot = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            if (!Directory.Exists(webRoot) || !File.Exists(Path.Combine(webRoot, "index.html")))
            {
                throw new DirectoryNotFoundException(
                    $"Die lokale Programmoberfläche wurde nicht gefunden. Erwarteter Pfad: {webRoot}");
            }

            var webViewVersion = CoreWebView2Environment.GetAvailableBrowserVersionString();
            if (string.IsNullOrWhiteSpace(webViewVersion))
            {
                throw new InvalidOperationException(
                    "Microsoft Edge WebView2 Runtime ist nicht installiert. Bitte den Konstruktionsprogramm-Installer erneut ausführen oder die Reparatur starten.");
            }

            var userDataFolder = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Konstruktionsprogramm",
                "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
            await Frontend.EnsureCoreWebView2Async(environment);
            Frontend.CoreWebView2.SetVirtualHostNameToFolderMapping(
                VirtualHostName,
                webRoot,
                CoreWebView2HostResourceAccessKind.Allow);
            _localOllamaProxy = new LocalOllamaProxy();
            _localOllamaProxy.Register(Frontend.CoreWebView2);
            _localCadBridge = new LocalCadBridge();
            _localCadBridge.Register(Frontend.CoreWebView2);
            Frontend.CoreWebView2.NavigationStarting += OnNavigationStarting;
            Frontend.CoreWebView2.NavigationCompleted += OnNavigationCompleted;
            Frontend.CoreWebView2.NewWindowRequested += OnNewWindowRequested;
            Frontend.CoreWebView2.PermissionRequested += OnPermissionRequested;
            // WebView2-Folder-Mapping liefert die konkrete index.html sicher;
            // der React-Router besitzt dafür eine kompatible Start-Fallback-Route.
            Frontend.Source = new Uri($"{LocalOrigin}/index.html");
            ConnectionStatus.Text = "Native Desktop-Oberfläche bereit";
        }
        catch (Exception exception)
        {
            ConnectionStatus.Text = "Lokale Module konnten nicht geladen werden";
            NativeLoadingOverlay.Visibility = Visibility.Visible;
            MessageBox.Show(
                $"Die native Desktop-Oberfläche konnte nicht gestartet werden.\n\n{exception.Message}\n\nBitte den Installer reparieren oder die fehlende Komponente nachinstallieren.",
                "Konstruktionsprogramm",
                MessageBoxButton.OK,
                MessageBoxImage.Error);
        }
    }

    private void NavigationButton_Click(object sender, RoutedEventArgs e)
    {
        if (sender is not Button button || button.Tag is not string route) return;
        NavigateTo(route);
    }

    private async void NavigateTo(string route)
    {
        _pendingRoute = string.IsNullOrWhiteSpace(route) ? "/" : route;
        ActiveModuleStatus.Text = ModuleNames.TryGetValue(_pendingRoute, out var moduleName)
            ? moduleName
            : "Lokales Modul";
        ConnectionStatus.Text = $"Öffne {ActiveModuleStatus.Text} …";

        if (!_frontendReady || Frontend.CoreWebView2 is null)
        {
            return;
        }

        var safeRoute = JsonSerializer.Serialize(_pendingRoute);
        await Frontend.CoreWebView2.ExecuteScriptAsync(
            $"window.history.pushState({{}}, '', {safeRoute}); window.dispatchEvent(new PopStateEvent('popstate')); ");
        ConnectionStatus.Text = "Native Navigation bereit";
    }

    private void OnNavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs e)
    {
        if (e.Uri.StartsWith(LocalOrigin, StringComparison.OrdinalIgnoreCase)) return;
        e.Cancel = true;
        ConnectionStatus.Text = "Externe Navigation blockiert";
    }

    private void OnNavigationCompleted(object? sender, CoreWebView2NavigationCompletedEventArgs e)
    {
        if (!e.IsSuccess)
        {
            ConnectionStatus.Text = "Lokales Modul konnte nicht geladen werden";
            return;
        }

        _frontendReady = true;
        NativeLoadingOverlay.Visibility = Visibility.Collapsed;
        ConnectionStatus.Text = "Native Desktop-Oberfläche bereit";
        if (_pendingRoute != "/")
        {
            NavigateTo(_pendingRoute);
        }
    }

    private void OnNewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        ConnectionStatus.Text = "Neues Fenster blockiert – Freigabe erforderlich";
    }

    private void OnPermissionRequested(object? sender, CoreWebView2PermissionRequestedEventArgs e)
    {
        // Die installierte lokale Oberfläche darf ausschließlich ihr Mikrofon
        // für die lokale Whisper-Aufnahme verwenden. Andere Berechtigungen und
        // fremde Ursprünge bleiben blockiert.
        if (e.PermissionKind == CoreWebView2PermissionKind.Microphone &&
            e.Uri.StartsWith(LocalOrigin, StringComparison.OrdinalIgnoreCase))
        {
            e.State = CoreWebView2PermissionState.Allow;
            return;
        }

        e.State = CoreWebView2PermissionState.Deny;
    }

    private void ExitButton_Click(object sender, RoutedEventArgs e)
    {
        Close();
    }

    private void OnClosed(object? sender, EventArgs e)
    {
        _localOllamaProxy?.Dispose();
        _localCadBridge?.Dispose();
        if (Frontend.CoreWebView2 is not null)
        {
            Frontend.CoreWebView2.PermissionRequested -= OnPermissionRequested;
        }
        Frontend.Dispose();
    }
}
