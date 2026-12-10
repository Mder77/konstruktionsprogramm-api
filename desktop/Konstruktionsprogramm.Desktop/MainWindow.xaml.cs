using System;
using System.IO;
using System.Threading.Tasks;
using System.Windows;
using Microsoft.Web.WebView2.Core;

namespace Konstruktionsprogramm.Desktop;

public partial class MainWindow : Window
{
    private const string LocalOrigin = "https://app.konstruktionsprogramm.local";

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
            var userDataFolder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Konstruktionsprogramm", "WebView2");
            var environment = await CoreWebView2Environment.CreateAsync(null, userDataFolder);
            await Frontend.EnsureCoreWebView2Async(environment);
            Frontend.CoreWebView2.SetVirtualHostNameToFolderMapping(
                "app.konstruktionsprogramm.local",
                Path.Combine(AppContext.BaseDirectory, "wwwroot"),
                CoreWebView2HostResourceAccessKind.Allow);
            Frontend.CoreWebView2.NavigationStarting += OnNavigationStarting;
            Frontend.CoreWebView2.NewWindowRequested += OnNewWindowRequested;
            Frontend.Source = new Uri($"{LocalOrigin}/index.html");
            ConnectionStatus.Text = "Lokale Desktop-Shell bereit";
        }
        catch (Exception exception)
        {
            ConnectionStatus.Text = "Frontend konnte nicht geladen werden";
            MessageBox.Show($"Die Desktop-Oberfläche konnte nicht gestartet werden.\n\n{exception.Message}", "Konstruktionsprogramm", MessageBoxButton.OK, MessageBoxImage.Error);
        }
    }

    private void OnNavigationStarting(object? sender, CoreWebView2NavigationStartingEventArgs e)
    {
        if (e.Uri.StartsWith(LocalOrigin, StringComparison.OrdinalIgnoreCase)) return;
        e.Cancel = true;
        ConnectionStatus.Text = "Externe Navigation blockiert";
    }

    private void OnNewWindowRequested(object? sender, CoreWebView2NewWindowRequestedEventArgs e)
    {
        e.Handled = true;
        ConnectionStatus.Text = "Neues Fenster blockiert – Freigabe erforderlich";
    }

    private void OnClosed(object? sender, EventArgs e)
    {
        Frontend.Dispose();
    }
}
