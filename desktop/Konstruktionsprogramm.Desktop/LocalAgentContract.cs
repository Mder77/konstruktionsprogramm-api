using System;
using System.Collections.Generic;
using System.IO;

namespace Konstruktionsprogramm.Desktop;

public sealed record ApprovedManifest(
    string JobId,
    string ProjectId,
    string Operation,
    string InputManifestPath,
    string OutputDirectory,
    string ApprovedBy,
    string ApprovalHash,
    int TimeoutSeconds = 3600);

public static class LocalAgentContract
{
    private static readonly HashSet<string> AllowedOperations = new(StringComparer.OrdinalIgnoreCase)
    {
        "inventor_manifest", "autocad_manifest", "three_ds_max_manifest", "ocr_manifest", "audio_manifest", "reference_rebuild_manifest"
    };

    public static void Validate(ApprovedManifest manifest)
    {
        if (string.IsNullOrWhiteSpace(manifest.JobId) || string.IsNullOrWhiteSpace(manifest.ProjectId))
            throw new InvalidOperationException("Auftrag und Projekt müssen angegeben werden.");
        if (!AllowedOperations.Contains(manifest.Operation))
            throw new InvalidOperationException("Die Operation ist für den lokalen Agenten nicht freigegeben.");
        if (!manifest.InputManifestPath.EndsWith(".json", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Das Eingabemanifest muss eine JSON-Datei sein.");
        if (manifest.InputManifestPath.Contains("..", StringComparison.Ordinal) || manifest.OutputDirectory.Contains("..", StringComparison.Ordinal))
            throw new InvalidOperationException("Parent-Traversal ist nicht zulässig.");
        if (string.IsNullOrWhiteSpace(manifest.ApprovedBy) || string.IsNullOrWhiteSpace(manifest.ApprovalHash))
            throw new InvalidOperationException("Eine menschliche Freigabe mit Prüfsumme ist erforderlich.");
        if (manifest.TimeoutSeconds is < 30 or > 86400)
            throw new InvalidOperationException("Das Zeitlimit liegt außerhalb des erlaubten Bereichs.");
        _ = Path.GetFullPath(manifest.InputManifestPath);
        _ = Path.GetFullPath(manifest.OutputDirectory);
    }
}
