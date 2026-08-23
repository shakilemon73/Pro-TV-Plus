// Cloudflare Pages Function — /api/download-apk
// 302-redirects to the Dropbox direct-download link.

const DROPBOX_APK =
  'https://www.dropbox.com/scl/fi/qpnkbk7mv0qqoe98xzjvr/Pro-TV-Plus.apk?rlkey=041bzkgs9eny4qcje1irbsbuq&st=s0d6pjp5&dl=1';

export const onRequest = () => {
  return Response.redirect(DROPBOX_APK, 302);
};
