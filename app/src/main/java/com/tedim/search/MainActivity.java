
package com.tedim.search;


import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.Window;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.view.View;



import android.os.Bundle;
import android.content.res.Configuration;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.app.AlertDialog;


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

                AlertDialog dialog =
                    new AlertDialog.Builder(MainActivity.this).create();

                LinearLayout layout = new LinearLayout(MainActivity.this);
                layout.setOrientation(LinearLayout.VERTICAL);
                layout.setGravity(Gravity.CENTER);
                layout.setPadding(24, 28, 24, 24);

                GradientDrawable background = new GradientDrawable();
                background.setColor(Color.WHITE);
                background.setCornerRadius(28);
                background.setStroke(2, Color.rgb(220, 210, 235));

                layout.setBackground(background);

                TextView book = new TextView(MainActivity.this);
                book.setText("📖");
                book.setTextSize(42);
                book.setGravity(Gravity.CENTER);
                layout.addView(book);

                TextView title = new TextView(MainActivity.this);
                title.setText("ZBC LABU");
                title.setTextColor(Color.rgb(102, 54, 165));
                title.setTextSize(23);
                title.setTypeface(null, Typeface.BOLD);
                title.setGravity(Gravity.CENTER);
                title.setPadding(0, 8, 0, 15);
                layout.addView(title);

                View divider = new View(MainActivity.this);
                divider.setBackgroundColor(Color.rgb(225, 215, 240));

                LinearLayout.LayoutParams dividerParams =
                    new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT, 2
                    );

                dividerParams.setMargins(5, 0, 5, 18);
                layout.addView(divider, dividerParams);

                TextView message = new TextView(MainActivity.this);
                message.setText(
                    "Are you sure you want to close ZBC LABU?"
                );
                message.setTextColor(Color.rgb(65, 65, 65));
                message.setTextSize(16);
                message.setGravity(Gravity.CENTER);
                message.setPadding(5, 0, 5, 24);
                layout.addView(message);

                LinearLayout buttons = new LinearLayout(MainActivity.this);
                buttons.setOrientation(LinearLayout.HORIZONTAL);
                buttons.setGravity(Gravity.CENTER);
                buttons.setPadding(0, 5, 0, 0);

                TextView cancel = new TextView(MainActivity.this);
                cancel.setText("Cancel");
                cancel.setTextColor(Color.WHITE);
                cancel.setTextSize(20);
                cancel.setTypeface(null, Typeface.BOLD);
                cancel.setGravity(Gravity.CENTER);
                cancel.setPadding(5, 37, 5, 37);

                GradientDrawable blue = new GradientDrawable();
                blue.setColor(Color.rgb(40, 120, 200));
                blue.setCornerRadius(14);
                cancel.setBackground(blue);

                TextView quit = new TextView(MainActivity.this);
                quit.setText("Quit App");
                quit.setTextColor(Color.WHITE);
                quit.setTextSize(20);
                quit.setTypeface(null, Typeface.BOLD);
                quit.setGravity(Gravity.CENTER);
                quit.setPadding(5, 37, 5, 37);

                GradientDrawable red = new GradientDrawable();
                red.setColor(Color.rgb(223, 69, 69));
                red.setCornerRadius(14);
                quit.setBackground(red);

                LinearLayout.LayoutParams buttonParams =
                    new LinearLayout.LayoutParams(0,
                        LinearLayout.LayoutParams.WRAP_CONTENT, 1);

                buttonParams.setMargins(5, 0, 5, 0);

                buttons.addView(cancel, buttonParams);
                buttons.addView(quit, buttonParams);

                layout.addView(buttons);

                dialog.setView(layout);
                dialog.setCancelable(true);
                dialog.show();

                Window window = dialog.getWindow();

                if (window != null) {
                    window.setBackgroundDrawableResource(
                        android.R.color.transparent
                    );

                    window.setGravity(Gravity.CENTER);

                    float density =
                        getResources().getDisplayMetrics().density;

                    window.setLayout(
                        (int)(320 * density),
                        WindowManager.LayoutParams.WRAP_CONTENT
                    );
                }

                cancel.setOnClickListener(v -> dialog.dismiss());

                quit.setOnClickListener(v -> {
                    dialog.dismiss();
                    finish();
                });
            }
        }
    );
}

    
    }
    