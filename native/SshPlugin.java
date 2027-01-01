package com.bryansikame.wakeuppc;

import android.util.Base64;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.jcraft.jsch.*;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;

@CapacitorPlugin(name = "Ssh")
public class SshPlugin extends Plugin {
    @PluginMethod
    public void exec(PluginCall call) {
        final String host = call.getString("host", "");
        final String user = call.getString("user", "");
        final String password = call.getString("password", "");
        final String command = call.getString("command", "");
        final String hostKey = call.getString("hostKey", "");
        new Thread(() -> {
            Session session = null;
            try {
                JSch jsch = new JSch();
                // Clé du PC déjà connue : on refuse tout autre PC avant d'envoyer le mot de passe
                if (!hostKey.isEmpty()) jsch.getHostKeyRepository().add(new HostKey(host, Base64.decode(hostKey, Base64.DEFAULT)), null);
                session = jsch.getSession(user, host, 22);
                session.setPassword(password);
                session.setConfig("StrictHostKeyChecking", hostKey.isEmpty() ? "no" : "yes");
                session.setConfig("PreferredAuthentications", "password");
                session.connect(10000);
                ChannelExec channel = (ChannelExec) session.openChannel("exec");
                channel.setCommand(command);
                ByteArrayOutputStream errors = new ByteArrayOutputStream();
                channel.setErrStream(errors);
                InputStream in = channel.getInputStream();
                channel.connect(10000);
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] buf = new byte[1024];
                long end = System.currentTimeMillis() + 20000;
                while (System.currentTimeMillis() < end) {
                    while (in.available() > 0 && out.size() < 20000) {
                        int n = in.read(buf);
                        if (n < 0) break;
                        out.write(buf, 0, n);
                    }
                    if (channel.isClosed() && (in.available() == 0 || out.size() >= 20000)) break;
                    Thread.sleep(100);
                }
                JSObject result = new JSObject();
                result.put("output", out.toString("UTF-8") + errors.toString("UTF-8"));
                result.put("code", channel.getExitStatus());
                result.put("hostKey", session.getHostKey().getKey());
                call.resolve(result);
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            } finally {
                if (session != null) session.disconnect();
            }
        }).start();
    }
}
