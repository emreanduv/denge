using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

// Sahne elle düzenlenmez: derleme sırasında koddan kurulur (game-ci buildMethod).
public static class Derle
{
    const string Sahne = "Assets/Sahneler/Acilis.unity";

    static void SahneKur()
    {
        Directory.CreateDirectory("Assets/Sahneler");
        var s = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        var kam = new GameObject("Kamera").AddComponent<Camera>();
        kam.clearFlags = CameraClearFlags.SolidColor;
        kam.backgroundColor = new Color(0.08f, 0.10f, 0.14f);
        kam.tag = "MainCamera";
        new GameObject("Acilis").AddComponent<Acilis>();
        EditorSceneManager.SaveScene(s, Sahne);
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(Sahne, true) };
        PlayerSettings.companyName = "Mr. Anduv!";
        PlayerSettings.productName = "Denge";
    }

    static void Kur(BuildTarget hedef, string yol)
    {
        SahneKur();
        var r = BuildPipeline.BuildPlayer(new BuildPlayerOptions
        {
            scenes = new[] { Sahne }, locationPathName = yol, target = hedef, options = BuildOptions.None
        });
        if (r.summary.result != UnityEditor.Build.Reporting.BuildResult.Succeeded)
            throw new System.Exception("Derleme başarısız: " + r.summary.result);
    }

    public static void WebGL() { Kur(BuildTarget.WebGL, "build/WebGL/Denge"); }
    public static void Android() { Kur(BuildTarget.Android, "build/Android/Denge.apk"); }
    public static void Mac() { Kur(BuildTarget.StandaloneOSX, "build/Mac/Denge.app"); }
    public static void Windows() { Kur(BuildTarget.StandaloneWindows64, "build/Windows/Denge.exe"); }
}
