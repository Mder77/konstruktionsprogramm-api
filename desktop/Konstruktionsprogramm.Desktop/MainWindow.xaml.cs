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
    // .local kann von Windows/WebView2 als lokale Namensauflösung behandelt
    // werden und führt dann trotz Folder-Mapping zu ERR_ACCESS_DENIED. Der
    // reservierte Beispieldomain-Host ist für virtuelle WebView2-Hosts geeignet.
    private const string VirtualHostName = "appassets.example";
    private const string LocalOrigin = "https://appassets.example";
    private string _pendingRoute = "/";
    private bool _frontendReady;

    private static readonly IReadOnlyDictionary<string, string> ModuleNames = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
    {
        ["/"] = "Startarbeitsbereich",
        ["/projektchat"] = "Projektchat",
        ["/lokale-ki/verbinden"] = "Lokale KI verbinden",
        ["/skeleton-planer"] = "Skeleton / Industrieanlage",
        ["/projektarbeitsbereich"] = "Projektarbeitsbereich",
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
            Frontend.CoreWebView2.NavigationStarting += OnNavigationStarting;
            Frontend.CoreWebView2.NavigationCompleted += OnNavigationCompleted;
            Frontend.CoreWebView2.NewWindowRequested += OnNewWindowRequested;
            // Die React-Router-Anwendung erwartet die Root-Route. Der direkte
            // Aufruf von /index.html würde wouter als unbekannte Fachroute
            // behandeln und deshalb die sichtbare 404-Seite anzeigen.
            Frontend.Source = new Uri($"{LocalOrigin}/");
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

    private void ExitButton_Click(object sender, RoutedEventArgs e)
    {
        Close();
    }

    private void OnClosed(object? sender, EventArgs e)
    {
        Frontend.Dispose();
    }
}
