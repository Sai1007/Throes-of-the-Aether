/* Menu-launched client: fetch authoritative board, then poll match updates. */
window.Multiplayer = (/* DOC 001 — Claims a player seat and sends player requests to the host. */() => {
  // Read the player number from the page address. Without a seat number, the battlefield can run offline.
  const selection = new URLSearchParams(location.search).get('player');
  const playerId = selection === '1' || selection === '2' ? `player${selection}` : null;
  // The browser holds one slot token. Polling retrieves the latest board;
  // heartbeats keep this particular slot alive.
  let token = null;
  let latestRevision = -1;
  let latestSample = -Infinity;
  let timer = null;
  let heartbeatTimer = null;
  let onState = /* DOC 002 — Start with an empty board-update handler until the battlefield supplies a real one. */() => {};
  let onStatus = /* DOC 003 — Start with an empty connection-message handler until the battlefield supplies a real one. */() => {};

  // Send data to the host and convert the reply back into information JavaScript can use.
  // DOC 004 — Send data to the host and convert the reply back into information JavaScript can use.
  async function request(url, method = 'GET', body) {
    const response = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store'
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Server error ${response.status}`);
    return data;
  }

  // A slow poll can arrive after a successful action. Ignore older samples
  // so the turn, HP and piece positions do not jump backward.
  // DOC 005 — Handle accept for this part of multiplayer and launch.
  function accept(state) {
    if (state.revision < latestRevision || (state.revision === latestRevision && state.serverNow < latestSample)) return;
    latestRevision = state.revision;
    latestSample = state.serverNow;
    onState(state);
  }

  // Claim a seat, then keep getting board updates and separately tell the host this tab is still open.
  // DOC 006 — Claim a seat, then keep getting board updates and separately tell the host this tab is still open.
  async function connect(stateHandler, statusHandler) {
    if (!playerId) return;
    onState = stateHandler;
    onStatus = statusHandler;
    try {
      const joined = await request('/join', 'POST', { playerId });
      token = joined.token;
      accept(joined.state);
      onStatus(`Connected as ${playerId}. Battlefield and turns are shared.`);
      timer = setInterval(/* DOC 007 — Run the next update when the timer or browser frame fires. */async () => {
        try {
          accept(await request('/state'));
          onStatus(`Connected as ${playerId}. Battlefield and turns are shared.`);
        } catch (error) {
          onStatus(`Connection lost: ${error.message}`);
        }
      }, 300);
      heartbeatTimer = setInterval(/* DOC 008 — Run the next update when the timer or browser frame fires. */async () => {
        try {
          await request('/heartbeat', 'POST', { playerId, token });
        } catch (error) {
          onStatus(`Player slot lost: ${error.message}. Return to the menu to reconnect.`);
          clearInterval(timer);
          clearInterval(heartbeatTimer);
          token = null;
        }
      }, 3000);
    } catch (error) {
      onStatus(`Could not join: ${error.message}. Return to the menu or retry after 15 seconds.`);
    }
  }

  // Ask the host to place this fighter on a starting square. Do not move it locally before the host reply.
  // DOC 009 — Ask the host to place this fighter on a starting square. Do not move it locally before the host reply.
  async function place(x, z) {
    if (!token) throw new Error('Not connected to a player slot');
    const state = await request('/position', 'POST', { playerId, token, x, z });
    accept(state);
  }

  // Send a requested move, attack, or other action. Draw the host's reply, not the player's guess.
  // DOC 010 — Send a requested move, attack, or other action. Draw the host's reply, not the player's guess.
  async function action(input) {
    if (!token) throw new Error('Not connected to a player slot');
    const state = await request('/action', 'POST', { playerId, token, action: input });
    accept(state);
  }

  // The beacon lets a closed tab release its slot without delaying navigation.
  // If it fails to arrive, the host releases the slot when its lease expires.
  window.addEventListener('pagehide', /* DOC 011 — Run the associated page or game update. Runs when the browser leaves the page. */() => {
    if (token) navigator.sendBeacon('/leave', new Blob(
      [JSON.stringify({ playerId, token })], { type: 'application/json' }
    ));
  });

  return { playerId, connect, place, action };
})();
