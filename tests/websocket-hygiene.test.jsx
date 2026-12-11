import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, act, cleanup } from '@testing-library/react';
import { AppProvider, useAppState } from '../src/context/AppProvider.jsx';
import { useRealtimeRoom } from '../src/hooks/useRealtimeRoom.js';

afterEach(() => {
  cleanup();
});

describe('Homework 3 & Sprint 3: Leak-Free WebSocket Hygiene Verification', () => {
  it('maintains strictly 1 WebSocket connection across 25+ incoming messages and tears down cleanly', () => {
    const instances = [];

    class MockPusher {
      constructor(key, options) {
        this.key = key;
        this.options = options;
        this.channels = new Map();
        this.unsubscribed = [];
        this.disconnected = false;
        this.unsubscribe = vi.fn((name) => this.unsubscribed.push(name));
        this.disconnect = vi.fn(() => {
          this.disconnected = true;
        });
        instances.push(this);
      }

      subscribe(channelName) {
        const listeners = new Map();
        const channel = {
          name: channelName,
          bind: vi.fn((event, handler) => {
            listeners.set(event, handler);
          }),
          unbind_all: vi.fn(() => {
            listeners.clear();
          }),
          emit(event, payload) {
            const fn = listeners.get(event);
            if (fn) fn(payload);
          }
        };
        this.channels.set(channelName, channel);
        return channel;
      }
    }

    let latestState = null;

    function RoomHarness({ roomId }) {
      useRealtimeRoom(roomId, {
        PusherClient: MockPusher,
        key: 'test_pusher_key',
        cluster: 'ap1'
      });
      latestState = useAppState();
      return null;
    }

    const { rerender, unmount } = render(
      <AppProvider>
        <RoomHarness roomId="appeal-hub" />
      </AppProvider>
    );

    // Exactly 1 Pusher socket constructed on initial room mount
    expect(instances).toHaveLength(1);
    const firstSocket = instances[0];
    const roomChannel = firstSocket.channels.get('room-appeal-hub');
    expect(roomChannel).toBeDefined();

    // Stream 25 incoming chat messages rapidly
    act(() => {
      for (let i = 1; i <= 25; i += 1) {
        roomChannel.emit('chat-message', {
          _id: `ws-stress-msg-${i}`,
          roomId: 'appeal-hub',
          senderUid: `user-${i}`,
          senderName: `Reviewer ${i}`,
          text: `Telemetry verification frame #${i}`,
          createdAt: new Date().toISOString()
        });
      }
    });

    // CRITICAL INVARIANT: Strictly 1 WebSocket instance across 25+ messages (0 leaks!)
    expect(instances).toHaveLength(1);
    expect(firstSocket.disconnect).not.toHaveBeenCalled();
    expect(latestState.messagesByRoom['appeal-hub'].length).toBeGreaterThanOrEqual(25);

    // Switch to Room B ("hen-ho-nhung-khong-yeu") -> old socket MUST unbind_all + unsubscribe + disconnect
    rerender(
      <AppProvider>
        <RoomHarness roomId="hen-ho-nhung-khong-yeu" />
      </AppProvider>
    );

    expect(roomChannel.unbind_all).toHaveBeenCalledTimes(1);
    expect(firstSocket.unsubscribe).toHaveBeenCalledWith('room-appeal-hub');
    expect(firstSocket.disconnect).toHaveBeenCalledTimes(1);
    expect(instances).toHaveLength(2);

    // Unmount -> second socket MUST also tear down cleanly
    const secondSocket = instances[1];
    const secondChannel = secondSocket.channels.get('room-hen-ho-nhung-khong-yeu');
    unmount();

    expect(secondChannel.unbind_all).toHaveBeenCalledTimes(1);
    expect(secondSocket.unsubscribe).toHaveBeenCalledWith('room-hen-ho-nhung-khong-yeu');
    expect(secondSocket.disconnect).toHaveBeenCalledTimes(1);
  });
});
