package com.bryansikame.wakeuppc;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;

@CapacitorPlugin(name = "Voice")
public class VoicePlugin extends Plugin {
    // La fenêtre de dictée d'Android écoute : l'appli n'a pas besoin de la permission micro
    @PluginMethod
    public void listen(PluginCall call) {
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "fr-FR");
        try {
            startActivityForResult(call, intent, "heard");
        } catch (Exception e) {
            call.reject("Aucune reconnaissance vocale sur ce téléphone");
        }
    }

    @ActivityCallback
    private void heard(PluginCall call, ActivityResult result) {
        if (call == null) return;
        ArrayList<String> words = result.getData() == null ? null
            : result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (result.getResultCode() != Activity.RESULT_OK || words == null || words.isEmpty()) {
            call.reject("Rien entendu");
            return;
        }
        JSObject out = new JSObject();
        out.put("text", words.get(0));
        call.resolve(out);
    }
}
