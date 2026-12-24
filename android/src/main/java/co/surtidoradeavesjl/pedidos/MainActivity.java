package co.surtidoradeavesjl.pedidos;
import android.app.Activity;
import android.os.Bundle;
import android.content.*;
import android.net.Uri;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
public class MainActivity extends Activity {
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        WebView web = new WebView(this);
        setContentView(web);
        web.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                Uri u=r.getUrl();
                boolean dial="tel:+573215611353".equals(u.toString());
                if(r.isForMainFrame() && (dial || u.toString().startsWith("https://wa.me/573215611353?text="))){
                    try {startActivity(new Intent(dial?Intent.ACTION_DIAL:Intent.ACTION_VIEW,u));}
                    catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,"Llama al 321 561 1353",Toast.LENGTH_LONG).show();}
                }
                return true;
            }
        });
        try(BufferedReader in=new BufferedReader(new InputStreamReader(getAssets().open("index.html"),"UTF-8"))){
            StringBuilder html=new StringBuilder();
            String line;
            while((line=in.readLine())!=null) html.append(line).append('\n');
            web.loadDataWithBaseURL("https://appassets.androidplatform.net/",html.toString(),"text/html","UTF-8",null);
        }catch(IOException e){throw new IllegalStateException(e);}
    }
}