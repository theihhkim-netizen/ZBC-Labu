
package com.tedim.search;

import android.os.Bundle;
import android.content.res.Configuration;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;

public class MainActivity extends AppCompatActivity {

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        setContentView(webView);

        WebViewAssetLoader assetLoader =
            new WebViewAssetLoader.Builder()
                .addPathHandler(
                    "/assets/",
                    new WebViewAssetLoader.AssetsPathHandler(this)
                )
                .build();

        webView.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(
                WebView view,
                WebResourceRequest request
            ) {
                return assetLoader.shouldInterceptRequest(
                    request.getUrl()
                );
            }
        });

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);

        webView.loadUrl(
            "https://appassets.androidplatform.net/assets/index.html"
        );
    }

    // KEEP CURRENT PAGE WHEN ROTATING SCREEN
    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
    }

    // PHONE BACK BUTTON
    @Override
    public void onBackPressed() {

        webView.evaluateJavascript(
            "(function() {" +
            "var viewer = document.querySelector('.image-viewer');" +
            "if (viewer) {" +
            "viewer.remove();" +
            "return 'viewer';" +
            "}" +
            "return 'page';" +
            "})()",
            value -> {

                if ("\"viewer\"".equals(value)) {
                    return;
                }

                if (webView.canGoBack()) {
                    webView.goBack();
                } else {
                    finish();
                }
            }
        );
    }
}
