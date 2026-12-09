/* Shared page behaviour for the inner pages: the header gets a thin border once the page scrolls. */
(function(){
  var top = document.querySelector('.rk-top'); if (!top) return;
  var onScroll = function(){ top.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
})();
