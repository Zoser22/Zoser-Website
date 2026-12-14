// Serves the Meta (Facebook) Pixel as a script, using the Pixel ID set in Vercel.
// Env (set in Vercel): META_PIXEL_ID, digits only. If it is missing, this returns an
// empty script and nothing is tracked.
// site.js puts events in window._zpq until this script loads; this script sends them.

module.exports = function handler(req, res) {
  const id = String(process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
  if (!/^[0-9]{5,20}$/.test(id)) return res.status(200).send("/* Meta Pixel: META_PIXEL_ID is not set */\n");
  res.status(200).send(`(function () {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '${id}');
  fbq('track', 'PageView');
  var q = window._zpq || [];
  window._zpq = { push: function (a) { fbq.apply(null, a); } };
  for (var i = 0; i < q.length; i++) fbq.apply(null, q[i]);
})();
`);
};
