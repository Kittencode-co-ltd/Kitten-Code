// The Firebase web config (public by design: access is guarded by firestore.rules and Auth).
// One copy for both sides: the back office imports it (firebase-config.js) and so does the public
// site's bundle (app/_site/firebase.ts).
export const FIREBASE_WEB_CONFIG = {
    apiKey: 'AIzaSyC6H2iwP7VKaFX5rOzOGJDFBY6ayR1mpTc',
    authDomain: 'kitten-code.firebaseapp.com',
    projectId: 'kitten-code',
    storageBucket: 'kitten-code.firebasestorage.app',
    messagingSenderId: '309423062731',
    appId: '1:309423062731:web:19a94778a32f87a8f3654e',
};
