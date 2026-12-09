package org.chronos718.server.model;

import io.netty.channel.Channel;

/**
 * Represents an active Player session in the Revision 718 game world.
 */
public class Player {
    private final int index;
    private final String username;
    private final Channel channel;

    private int rights = 0; // 0=Player, 1=Mod, 2=Admin, 7=Ironman
    private int x = 3222; // Lumbridge Castle Courtyard default spawn
    private int y = 3218;
    private int plane = 0;

    // Movement queues and animation state
    private int walkDirection = -1;
    private int runDirection = -1;
    private boolean updateNeeded = true;

    public Player(int index, String username, Channel channel) {
        this.index = index;
        this.username = username;
        this.channel = channel;
    }

    public int getIndex() { return index; }
    public String getUsername() { return username; }
    public Channel getChannel() { return channel; }
    public int getRights() { return rights; }
    public void setRights(int rights) { this.rights = rights; }

    public int getX() { return x; }
    public int getY() { return y; }
    public int getPlane() { return plane; }

    public void setPosition(int x, int y, int plane) {
        this.x = x;
        this.y = y;
        this.plane = plane;
        this.updateNeeded = true;
    }

    public int getRegionId() {
        return ((x >> 6) << 8) | (y >> 6);
    }

    public boolean isUpdateNeeded() { return updateNeeded; }
    public void resetUpdateFlags() {
        this.updateNeeded = false;
        this.walkDirection = -1;
        this.runDirection = -1;
    }
}
