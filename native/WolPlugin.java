package com.bryansikame.wakeuppc;

import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.net.*;
import java.util.*;

@CapacitorPlugin(name = "Wol")
public class WolPlugin extends Plugin {
    @PluginMethod
    public void wake(PluginCall call) {
        final String mac = call.getString("mac", "").replaceAll("[^0-9A-Fa-f]", "");
        if (mac.length() != 12) {
            call.reject("Adresse MAC invalide");
            return;
        }
        new Thread(() -> {
            try (DatagramSocket socket = new DatagramSocket()) {
                byte[] packet = new byte[102];
                Arrays.fill(packet, 0, 6, (byte) 0xFF);
                for (int i = 6; i < packet.length; i++) {
                    int b = (i % 6) * 2;
                    packet[i] = (byte) Integer.parseInt(mac.substring(b, b + 2), 16);
                }
                socket.setBroadcast(true);
                Set<InetAddress> targets = new HashSet<>();
                targets.add(InetAddress.getByName("255.255.255.255"));
                for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces()))
                    for (InterfaceAddress a : n.getInterfaceAddresses())
                        if (a.getBroadcast() != null) targets.add(a.getBroadcast());
                int sent = 0;
                for (InetAddress target : targets)
                    for (int port : new int[] { 7, 9 }) {
                        try {
                            socket.send(new DatagramPacket(packet, packet.length, target, port));
                            sent++;
                        } catch (Exception ignored) {
                            // certaines interfaces (données mobiles) refusent la diffusion
                        }
                    }
                if (sent == 0) call.reject("Envoi impossible : connecte-toi au Wi-Fi du PC");
                else call.resolve();
            } catch (Exception e) {
                call.reject(String.valueOf(e.getMessage()));
            }
        }).start();
    }
}
