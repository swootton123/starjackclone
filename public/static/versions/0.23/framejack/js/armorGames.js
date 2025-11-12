(function () {
	function isHostedByArmorGames() {
		var host = getEmbeddingHost();
		return host && GAME_CONFIG.armorGames.embeddingDomains.indexOf(host) >= 0;
	}

	window.armorGames = null;
	if(isHostedByArmorGames()) {
		armorGames = { initialized: false };

		window.addEventListener('message', function(ev) {
			/*if(ev.origin != parent.origin) {
				return;
			}*/
			switch(ev.data.type) {
				case 'armorGamesState':
					if(ev.data.initialized && !window.armorGames.initialized) {
						console.log('Armor Games API initialized');
						armorGames.initialized = true;
						armorGames.user = ev.data.auth;
						armorGames.login = function() {
							parent.postMessage({ type: 'armorGamesLogin' }, '*');
						};
						if(ev.data.auth) {
							window.gameInstance.SendMessage('ArmorGamesAPI', 'OnArmorGamesLoggedIn', JSON.stringify(ev.data.auth));
						}
					}
					break;
				case 'armorGamesLoggedIn':
					console.log('Armor Games user logged in');
					window.gameInstance.SendMessage('ArmorGamesAPI', 'OnArmorGamesLoggedIn', JSON.stringify(ev.data.auth));
					break;
				default:
					console.warn("Unknown message type: " + ev.data.type);
					break;
			}
		});

		parent.postMessage({ type: 'armorGamesUpdateState' }, '*');
	}
})();