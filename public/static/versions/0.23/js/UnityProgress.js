(function () {
	function ProgressBar(element, progressMultiplier) {
		this.barElement = element;
		this.progress = 0.0;

		this.onProgressChanged = progress => {
			this.progress = progress;
			this.update();
		};

		this.onComplete = () => {
			this.progress = 1.0;
		};

		this.hide = () => {
			this.container.style.display = "none";
		};

		this.update = () => {
			this.barElement.style.width = (Math.min(this.progress * progressMultiplier, 1)) * 100 + '%';
		}

		this.update();
	}

	let progressBar = null;

	window.gameLoaded = false;
	window.UnityProgress = function (gameInstance, progress) {
		if (window.onGameLoadProgress) {
			window.onGameLoadProgress(progress);
		}
		let body = document.getElementsByTagName('body')[0];
		if (progress >= 1) {
			body.classList.remove('game-downloading');
			body.classList.remove('game-decompressing');
			body.classList.add('game-loaded');
			window.gameLoaded = true;
			if(progressBar) {
				progressBar.onComplete();
			}
			if (window.onGameLoaded) {
				window.onGameLoaded();
			}
			$(window).trigger('game-loaded');
		} else if(progress >= GAME_CONFIG.loading.decompressLoadingProgress) {
			body.classList.remove('game-downloading');
			body.classList.add('game-decompressing');
			if(progressBar) {
				progressBar.onProgressChanged(progress);
			}
		} else if(progressBar) {
			progressBar.onProgressChanged(progress);
		}
	};

	let playCount = 0;
	try {
		let playCountStr = window.localStorage.getItem('game.playCount');
		if (playCountStr) {
			playCount = parseInt(playCountStr) || 0;
		} else {
			playCount = window.localStorage.getItem('game.cached') === 'true' ? 10 : 0;
		}
		playCount++;
		window.localStorage.setItem('game.playCount', playCount);
	} catch (ex) {
		console.warn("Unable to access local storage", ex);
	}
	window.gamePlayCount = playCount;

	document.onreadystatechange = function () {
		if (document.readyState === "interactive") {
			let body = document.getElementsByTagName('body')[0];
			body.classList.add('game-downloading');
			progressBar = new ProgressBar(document.getElementById('progress-bar').firstElementChild, 1.0 / GAME_CONFIG.loading.decompressLoadingProgress);
		}
	};
})();