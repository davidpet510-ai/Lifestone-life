/* Shared behaviour for the inner pages: the header gets a thin border once the page scrolls (same as the homepage). */
(function(){
  var top = document.querySelector('.top'); if (!top) return;
  var onScroll = function(){ top.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
})();
