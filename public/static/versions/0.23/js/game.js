(function () {

	var WINDOW_MODE_FULL_SCREEN = 'fullScreen';
	var WINDOW_MODE_FULL_WINDOW = 'fullWindow';
	var WINDOW_MODE_WINDOWED = 'windowed';

	var _gameInitialized = false;
	var _delayedGameMessages = [];

	// prevent clicking inside canvas from selecting text
	$('#gameContainer').mousedown(function () { return false; });

	window.gameInitialized = function () {
		console.log('Game initialized');
		setTimeout(function () {
			_gameInitialized = true;
			for (var k = 0; k < _delayedGameMessages.length; k++) {
				var msg = _delayedGameMessages[k];
				gameInstance.SendMessage(msg.object, msg.method, msg.arg);
			}
			_delayedGameMessages = null;
		}, 100);
	};

	window.sendGameMesage = function (obj, method, arg) {
		if (_gameInitialized) {
			gameInstance.SendMessage(obj, method, arg);
		} else {
			_delayedGameMessages.push({ object: obj, method: method, arg: arg });
		}
	};

	window.callMethod = function (method, id, args) {
		if (window[method]) {
			var val = window[method].apply(null, args);
			gameInstance.SendMessage('ExternalScriptInterface', 'OnScriptResult', JSON.stringify({ id: id, value: val }));
		} else {
			// TODO: call error handler
		}
	};

	window.getUserAgent = function () {
		return navigator.userAgent;
	};

	window.getBrowser = function () {
		var agent = navigator.userAgent;
		if ((agent.indexOf("Opera") != -1 || agent.indexOf('OPR')) != -1) {
			return 'Opera';
		} else if (agent.indexOf("Edge") != -1) {
			return 'Edge';
		} else if (agent.indexOf("Chrome") != -1) {
			return 'Chrome';
		} else if (agent.indexOf("Safari") != -1) {
			return 'Safari';
		} else if (agent.indexOf("Firefox") != -1) {
			return 'Firefox';
		} else if ((agent.indexOf("MSIE") != -1) || (!!document.documentMode == true)) { //IF IE > 10
			return 'IE';
		} else {
			return null;
		}
	};

	window.onNextMouseUp = function (a) {
		var listener = function () {
			a();
			document.removeEventListener('mouseup', listener);
		};
		document.addEventListener('mouseup', listener);
	};

	window.openURL = function (url) {
		onNextMouseUp(function () {
			window.open(url);
		});
	};

	function setElementFullScreen(el) {
		onNextMouseUp(function () {
			var request = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
			request.call(el);
		});
	}

	function exitFullScreen() {
		onNextMouseUp(function () {
			var exitFS = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
			exitFS.call(document);
		});
	}

	function getWindowMode() {
		if(document.fullscreen || document.webkitIsFullScreen || document.mozFullScreen) {
			return WINDOW_MODE_FULL_SCREEN;
		} else if($('body').hasClass('full-window')) {
			return WINDOW_MODE_FULL_WINDOW;
		} else {
			return WINDOW_MODE_WINDOWED;
		}
	}

	function parseWindowMode(windowMode) {
		windowMode = windowMode.toLowerCase();
		if(windowMode == WINDOW_MODE_FULL_SCREEN.toLowerCase()) {
			return WINDOW_MODE_FULL_SCREEN;
		} else if(windowMode == WINDOW_MODE_FULL_WINDOW.toLowerCase()) {
			return WINDOW_MODE_FULL_WINDOW;
		} else {
			return WINDOW_MODE_WINDOWED;
		}
	}

	window.setWindowMode = function (windowMode) {
		windowMode = parseWindowMode(windowMode);
		var oldWindowMode = getWindowMode();
		if (windowMode == oldWindowMode) {
			return;
		}
		switch(oldWindowMode) {
			case WINDOW_MODE_FULL_SCREEN:
				exitFullScreen();
				break;
			case WINDOW_MODE_FULL_WINDOW:
				$('body').removeClass('full-window');
				break;
		}
		switch(windowMode) {
			case WINDOW_MODE_FULL_SCREEN:
				setElementFullScreen($('body').get(0));
				break;
			case WINDOW_MODE_FULL_WINDOW:
				$('body').addClass('full-window');
				gameInstance.SendMessage('ExternalScriptInterface', 'WindowModeChanged', WINDOW_MODE_FULL_WINDOW);
				break;
			default:
				gameInstance.SendMessage('ExternalScriptInterface', 'WindowModeChanged', WINDOW_MODE_WINDOWED);
				break;
		}
	};

	function onFullScreenChanged() {
		gameInstance.SendMessage('ExternalScriptInterface', 'WindowModeChanged', getWindowMode());
	}

	document.addEventListener('fullscreenchange', onFullScreenChanged);
	document.addEventListener('webkitfullscreenchange', onFullScreenChanged);
	document.addEventListener('mozfullscreenchange', onFullScreenChanged);
	document.addEventListener('msfullscreenchange', onFullScreenChanged);

	if (GAME_CONFIG.disableRightClick) {
		// prevent accidental right-clicking outside canvas from showing context menu
		document.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
	}

	window.getEmbeddingHost = function () {
		if (parent !== window) {
			// embedded in iframe
			var parentDomainElement = document.createElement('a');
			parentDomainElement.href = document.referrer;
			return parentDomainElement.hostname;
		} else {
			return null;
		}
	};

	function copyTextToClipboard(text) {
		var textArea = document.createElement("textarea");
		textArea.style.position = 'fixed';
		textArea.style.top = 0;
		textArea.style.left = 0;
		textArea.style.width = '2em';
		textArea.style.height = '2em';
		textArea.style.padding = 0;
		textArea.style.border = 'none';
		textArea.style.outline = 'none';
		textArea.style.boxShadow = 'none';
		textArea.style.background = 'transparent';
		textArea.value = text;
		document.body.appendChild(textArea);
		textArea.select();

		try {
			var successful = document.execCommand('copy');
			var msg = successful ? 'successful' : 'unsuccessful';
			console.log('Copying text command was ' + msg);
		} catch (err) {
			console.warn('Unable to copy text');
		}

		document.body.removeChild(textArea);
	}

	window.copyText = function (text) {
		var listener = function () {
			copyTextToClipboard(text);
			document.removeEventListener('mouseup', listener);
		};
		document.addEventListener('mouseup', listener);
	};

	window.onGameLoaded = function() {
		$('body').addClass('game-loaded');
	};


	window.getCPUClass = function () {
		return navigator.userAgent.indexOf("WOW64") >= 0 || navigator.userAgent.indexOf("Win64") >= 0 || navigator.userAgent.indexOf("Intel Mac OSX") >= 0 ? "x64" : "x86";
	};

	googleTrackEvent('Platform', 'CPU Class', getCPUClass());

})();
