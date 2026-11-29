/* ============ EduPulse · Lightweight SVG Charts ============ */
window.Edu = window.Edu || {};
Edu.charts = {};

Edu.charts.donut = function(container, percent, opts){
  opts = opts || {};
  const size = opts.size || 150;
  const thick = opts.thickness || 15;
  const color = opts.color || "#8b5cf6";
  const r = (size - thick) / 2;
  const C = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent || 0));
  const dash = (p / 100) * C;
  container.innerHTML =
    '<div class="donut-wrap">' +
    '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">' +
      '<circle cx="'+(size/2)+'" cy="'+(size/2)+'" r="'+r+'" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="'+thick+'"/>' +
      `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${thick}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)}" stroke-dashoffset="${(C-dash).toFixed(2)}" transform="rotate(-90 ${size/2} ${size/2})"/>` +
      '<text x="50%" y="47%" text-anchor="middle" dominant-baseline="middle" fill="#eef1f8" font-size="'+(size/5.4)+'" font-weight="700" font-family="Sora, sans-serif">'+Math.round(p)+'%</text>' +
      '<text x="50%" y="63%" text-anchor="middle" fill="#97a0b5" font-size="9.5" font-weight="600" font-family="Inter, sans-serif" letter-spacing="1.5">ATTENDANCE</text>' +
    '</svg></div>';
};

Edu.charts.area = function(container, points, opts){
  opts = opts || {};
  const w = 360, h = 170, padL = 12, padR = 12, padT = 16, padB = 22;
  const max = opts.max || Math.max(20, ...points.map(function(p){ return p.value; }));
  const n = points.length;
  const iw = w - padL - padR;
  const ih = h - padT - padB;
  const X = function(i){ return padL + (n <= 1 ? iw/2 : (i/(n-1))*iw); };
  const Y = function(v){ return padT + ih - ((v/max)*ih); };
  let line = "M "+X(0).toFixed(1)+" "+Y(points[0].value).toFixed(1);
  for(let i=1;i<n;i++) line += " L "+X(i).toFixed(1)+" "+Y(points[i].value).toFixed(1);
  const base = (padT + ih).toFixed(1);
  const area = line + " L "+X(n-1).toFixed(1)+" "+base+" L "+X(0).toFixed(1)+" "+base+" Z";
  const gid = "ag"+Math.round(Math.random()*1e6);
  const lgid = "lg"+Math.round(Math.random()*1e6);
  let grid = "";
  [0.33,0.66,1].forEach(function(f){
    const yv = padT + (ih*f);
    grid += '<line x1="'+padL+'" y1="'+yv.toFixed(1)+'" x2="'+(w-padR).toFixed(1)+'" y2="'+yv.toFixed(1)+'" stroke="rgba(255,255,255,.06)" stroke-width="1"/>';
  });
  const idxs = [];
  const stepI = Math.max(1, Math.ceil(n/4));
  for(let i=0;i<n;i+=stepI) idxs.push(i);
  if(!idxs.includes(n-1)) idxs.push(n-1);
  let xlabels = "";
  idxs.forEach(function(i){
    xlabels += '<text x="'+X(i).toFixed(1)+'" y="'+(h-6)+'" text-anchor="middle" fill="#6b7488" font-size="9" font-family="Inter, sans-serif">'+points[i].label+'</text>';
  });
  let dots = "";
  for(let i=0;i<n;i++){
    dots += '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(points[i].value).toFixed(1)+'" r="3" fill="#a78bfa" stroke="#0a0f1e" stroke-width="2"><title>'+points[i].label+": "+points[i].value+"%</title></circle>";
  }
  container.innerHTML =
    '<svg class="chart-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="width:100%;height:170px">' +
      '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a78bfa" stop-opacity="0.35"/><stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="'+lgid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs>' +
      grid +
      '<path d="'+area+'" fill="url(#'+gid+')" />' +
      '<path d="'+line+'" fill="none" stroke="url(#'+lgid+')" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />' +
      dots + xlabels +
    '</svg>';
};

Edu.charts.bars = function(container, data, opts){
  opts = opts || {};
  const w = 360, h = 210, padT = 20, padB = 24, padL = 6, padR = 6;
  const max = opts.max || Math.max(10, ...data.map(function(d){ return d.value; }));
  const ih = h - padT - padB;
  const iw = w - padL - padR;
  const bw = Math.min(44, (iw / data.length) * 0.55);
  const step = iw / data.length;
  const X = function(i){ return padL + step*i + step/2; };
  const H = function(v){ return padT + ih - (v/max)*ih; };
  const gid = "bg"+Math.round(Math.random()*1e6);
  let bars = "", vals = "", labels = "";
  data.forEach(function(d, i){
    const x = X(i);
    bars += '<rect x="'+(x-bw/2).toFixed(1)+'" y="'+H(d.value).toFixed(1)+'" width="'+bw+'" height="'+Math.max(2,(padT+ih-H(d.value))).toFixed(1)+'" rx="7" fill="url(#'+gid+')"/>';
    vals += '<text x="'+x.toFixed(1)+'" y="'+(H(d.value)-6).toFixed(1)+'" text-anchor="middle" fill="#e7eaf3" font-size="10" font-weight="700" font-family="Inter, sans-serif">'+d.value+'%</text>';
    labels += '<text x="'+x.toFixed(1)+'" y="'+(h-7)+'" text-anchor="middle" fill="#97a0b5" font-size="9.5" font-family="Inter, sans-serif">'+d.label+'</text>';
  });
  container.innerHTML =
    '<svg class="chart-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" style="width:100%;height:200px">' +
      '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs>' +
      '<line x1="'+padL+'" y1="'+padT+'" x2="'+(w-padR)+'" y2="'+padT+'" stroke="rgba(255,255,255,.06)"/>' +
      bars + vals + labels +
    '</svg>';
};
