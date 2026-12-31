
  /* pages */
  (function(){
    var main = document.getElementById('top'), names = ['about', 'contact', 'privacy' ], TO = 'contact@dreamforgestudio.games';
    function show(n){
      if(n==='games'){location.replace('arcade.html');return;}
      var p = names.indexOf(n) > -1 ? n : '';
      main.hidden = !!p;
      
      names.forEach(function(k){ document.getElementById('pg-' + k).hidden = k !== p; });
    }
    addEventListener('hashchange', function(){ show(location.hash.slice(1)); });
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a[data-pg]'); if (!a) return;
      e.preventDefault(); var n = a.getAttribute('data-pg');
      const change=()=>{show(n);location.hash=n||'top';window.scrollTo({top:0,behavior:'instant'});};
      if(document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && (n || main.hidden)){
        document.startViewTransition(change);
      } else change();
      
    });
    show(location.hash.slice(1));
    var m1 = document.getElementById('mail1');
    var cn = document.getElementById('cn'), ce = document.getElementById('ce'), cm = document.getElementById('cm');
    m1.textContent = TO; m1.href = 'mailto:' + TO;
    var m2 = document.getElementById('mail2'); if (m2){ m2.textContent = TO; m2.href = 'mailto:' + TO; }
    const topic = document.getElementById('topic');
    document.getElementById('inquiry').addEventListener('submit',function(e){
      e.preventDefault();
      const signature = [cn.value.trim(),ce.value.trim()].filter(Boolean).join(' · ');
      const body = [cm.value.trim(),signature].filter(Boolean).join('\r\n\r\n');
      location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(topic.value) + '&body=' + encodeURIComponent(body);
    });
    const status = document.getElementById('copyStatus');
    document.getElementById('copyMail').onclick = async function(){
      try {
        await navigator.clipboard.writeText(TO);
        status.textContent = 'Email address copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(m1);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Address selected. Use Copy to save it.';
      }
    };
    topic.onchange = function(){
      cm.placeholder = topic.value === 'Tinyverse support' ? 'What happened? Include your device model and game version.' : 'How can we help?';
    };
  })();

  