using UnityEngine;

// Denge — Unity karşılığının açılış sahnesi (iskelet). Oyun buraya adım adım taşınır.
// Kural: açılışta dil sorulur (Türkçe öne seçili), ana ekranda "Bir Mr. Anduv! yapımıdır." yazar.
public class Acilis : MonoBehaviour
{
    string dil = null;

    void Start()
    {
        dil = PlayerPrefs.GetString("dil", null);
        if (string.IsNullOrEmpty(dil)) dil = null;
        Application.targetFrameRate = 60;
    }

    void Update()
    {
        if (dil != null && Input.GetKeyDown(KeyCode.Escape)) { PlayerPrefs.DeleteKey("dil"); dil = null; }
    }

    void OnGUI()
    {
        float s = Mathf.Max(1f, Screen.height / 720f);
        var baslik = new GUIStyle(GUI.skin.label) { fontSize = (int)(44 * s), alignment = TextAnchor.MiddleCenter, fontStyle = FontStyle.Bold };
        var alt = new GUIStyle(GUI.skin.label) { fontSize = (int)(18 * s), alignment = TextAnchor.MiddleCenter };
        var dugme = new GUIStyle(GUI.skin.button) { fontSize = (int)(22 * s) };
        float w = Screen.width, h = Screen.height;

        GUI.Label(new Rect(0, h * 0.22f, w, 60 * s), "Denge", baslik);

        if (dil == null)
        {
            GUI.Label(new Rect(0, h * 0.42f, w, 30 * s), "Dil seçin / Choose language", alt);
            if (GUI.Button(new Rect(w / 2 - 170 * s, h * 0.50f, 160 * s, 50 * s), "Türkçe", dugme)) Sec("tr");
            if (GUI.Button(new Rect(w / 2 + 10 * s, h * 0.50f, 160 * s, 50 * s), "English", dugme)) Sec("en");
        }
        else
        {
            GUI.Label(new Rect(0, h * 0.45f, w, 30 * s),
                dil == "tr" ? "Unity sürümü hazırlanıyor." : "Unity version in progress.", alt);
        }

        GUI.Label(new Rect(0, h - 50 * s, w, 30 * s),
            dil == "en" ? "A Mr. Anduv! production. 1923" : "Bir Mr. Anduv! yapımıdır. 1923", alt);
    }

    void Sec(string d) { dil = d; PlayerPrefs.SetString("dil", d); PlayerPrefs.Save(); }
}
