(function () {
	function isHostedByKongregate() {
		var host = getEmbeddingHost();
		return host && GAME_CONFIG.kongregate.embeddingDomains.indexOf(host) >= 0;
	}

	if(isHostedByKongregate()) {
		(function(d, s, id) {
			var js, fjs = d.getElementsByTagName(s)[0];
			if (d.getElementById(id)) return;
			js = d.createElement(s); js.id = id;
			js.src = "//cdn1.kongregate.com/javascripts/kongregate_api.js";
			fjs.parentNode.insertBefore(js, fjs);
			js.onload = function() {
				console.log('Kongregate script loaded');
				kongregateAPI.loadAPI(function(){
					console.log('Kongregate API loaded');
					window.kongregate = kongregateAPI.getAPI();
					if(!kongregate.services.isGuest()) {
						console.log('Kongregate user logged in');
						window.gameInstance.SendMessage('KongregateAPI', 'OnKongregateLoggedIn', JSON.stringify({ id: kongregate.services.getUserId(), name: kongregate.services.getUsername(), authToken: kongregate.services.getGameAuthToken() }));
					}
					kongregate.services.addEventListener('login', function(){
						console.log('Kongregate user logged in');
						window.gameInstance.SendMessage('KongregateAPI', 'OnKongregateLoggedIn', JSON.stringify({ id: kongregate.services.getUserId(), name: kongregate.services.getUsername(), authToken: kongregate.services.getGameAuthToken() }));
					});
				});
			};
		}(document, 'script', 'kongregate-sdk'));
	}
})();