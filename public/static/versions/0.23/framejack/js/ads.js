(function () {

	(function (d, id) {
		var js, fjs = d.getElementsByTagName('script')[0];
		if (d.getElementById(id)) return;
		js = d.createElement('script');
		js.id = id;
		js.async = 1;
		js.src = "//api.adinplay.com/display/pub/SDQ/carjack.io/display.min.js";
		fjs.parentNode.insertBefore(js, fjs);
	}(document, 'adinplay-display-sdk'));

	(function (d, id) {
		var js, fjs = d.getElementsByTagName('script')[0];
		if (d.getElementById(id)) return;
		js = d.createElement('script');
		js.id = id;
		js.async = 1;
		js.src = "//api.adinplay.com/player/v2/SDQ/carjack.io/player.min.js";
		fjs.parentNode.insertBefore(js, fjs);
	}(document, 'adinplay-player-sdk'));

	var _window = window;
	var _aiptag = null;
	var _adPlayer = null;
	var _currentInterstitialAdType = -1;
	var _config = GAME_CONFIG.ads || {};
	if (!_config.videoAd) {
		_config.videoAd = {};
	}
	if (!_config.videoAd.width) {
		_config.videoAd.width = 960;
	}
	if (!_config.videoAd.height) {
		_config.videoAd.height = 540;
	}

	_aiptag = _window.aiptag = _window.aiptag || {};
	_aiptag.consented = true; //GDPR setting, please set this value to false if an EU user has declined or not yet accepted marketing cookies, for users outside the EU please use true
	_aiptag.cmd = _aiptag.cmd || [];
	_aiptag.cmd.display = _aiptag.cmd.display || [];
	_aiptag.cmd.player = _aiptag.cmd.player || [];

	aiptag.cmd.player.push(function () {
		_adPlayer = new aipPlayer({
			AD_WIDTH: _config.videoAd.width,
			AD_HEIGHT: _config.videoAd.height,
			AD_FULLSCREEN: false,
			AD_CENTERPLAYER: false,
			LOADING_TEXT: 'Loading Advertisement',
			PREROLL_ELEM: function () { return document.getElementById(_config.videoAd.element) },
			AIP_COMPLETE: function () {
				_window.gameInstance.SendMessage('AdsAPI', 'OnInterstitialAdComplete', _currentInterstitialAdType);
				_currentInterstitialAdType = -1;
			},
			AIP_REMOVE: function () {
			}
		});
	});

	function showStaticAd(id, x, y) {
		_aiptag.cmd.display.push(function () { aipDisplayTag.display(id); });
		var el = document.getElementById(id);
		el.style.display = 'block';
		if (x >= 0 && y >= 0) {
			setAdPosition(el, x, y);
		} else {
			clearAdPosition(el);
		}
	}

	function setAdPosition(el, x, y) {
		el.style.position = 'absolute';
		el.style.left = x + 'px';
		el.style.top = y + 'px';
		el.style.transform = 'none';
	}

	function clearAdPosition(el) {
		delete el.style.position;
		delete el.style.left;
		delete el.style.top;
		delete el.style.transform;
	}

	window.ads = {
		showStaticAd: function (type, x, y) {
			switch (type) {
				case 0:
					showStaticAd(_config.bannerAdID, x, y);
					_window.gameInstance.SendMessage('AdsAPI', 'OnStaticAdShown', type);
					break;
				case 1:
					showStaticAd(_config.overlayAdID, x, y);
					_window.gameInstance.SendMessage('AdsAPI', 'OnStaticAdShown', type);
					break;
			}
		},

		hideStaticAd: function (type) {
			switch (type) {
				case 0:
					document.getElementById(_config.bannerAdID).style.display = 'none';
					break;
				case 1:
					document.getElementById(_config.overlayAdID).style.display = 'none';
					break;
			}
		},

		showInterstitialAd: function (type, x, y) {
			_currentInterstitialAdType = type;
			switch (type) {
				case 0:
					_aiptag.cmd.player.push(function () { _adPlayer.startPreRoll(); });
					var el = document.getElementById(_config.videoAd.element);
					if (x >= 0 && y >= 0) {
						setAdPosition(el, x, y);
					} else {
						clearAdPosition(el);
					}
					_window.gameInstance.SendMessage('AdsAPI', 'OnInterstitialAdShown', type);
					break;
				case 1:
					showStaticAd(_config.overlayAdID, x, y);
					_window.gameInstance.SendMessage('AdsAPI', 'OnInterstitialAdShown', type);
					setTimeout(function () {
						document.getElementById(_config.overlayAdID).style.display = 'none';
						_window.gameInstance.SendMessage('AdsAPI', 'OnInterstitialAdComplete', _currentInterstitialAdType);
						_currentInterstitialAdType = -1;
					}, _config.interstitialAdDuration);
					break;
			}
		}
	};
})();