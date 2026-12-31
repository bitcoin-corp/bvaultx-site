(function(){
  // Same sums as the wallet: 30.44 days a month, 144 blocks a day, and the first heir six months later.
  var m=document.getElementById('months'),len=document.getElementById('len'),d1=document.getElementById('d1'),d2=document.getElementById('d2');
  function on(months){return new Date(Date.now()+months*30.44*864e5).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}
  function name(n){return n===1?'1 month':n%12===0?(n===12?'12 months':n/12+' years'):n+' months'}
  function draw(){var n=+m.value;len.textContent=name(n);m.setAttribute('aria-valuetext',name(n));d1.textContent='From about '+on(n);d2.textContent='From about '+on(n+6)}
  m.addEventListener('input',draw);draw();
})();
