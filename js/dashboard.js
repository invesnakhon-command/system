App.dashboard = (function () {
  function render() {
    const container = document.getElementById('tab-dashboard');
    if (!container) return;
    container.innerHTML = '';
  }

  return {
    render
  };
})();
