import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const css = document.createElement("style");
css.textContent = `
#google-auth{position:fixed;z-index:30;right:16px;top:16px;font:14px Arial,sans-serif;color:#fff}
#google-auth button{border:0;border-radius:10px;padding:11px 15px;font-weight:700;cursor:pointer;background:#fff;color:#202124;box-shadow:0 4px 16px #0005}
#google-auth .account{display:flex;align-items:center;gap:9px;background:#071a2add;border:1px solid #ffffff33;padding:7px 10px;border-radius:12px}
#google-auth img{width:30px;height:30px;border-radius:50%}
#google-auth .hint{display:none;position:absolute;right:0;top:54px;width:260px;padding:12px;background:#071a2f;border:1px solid #ffffff33;border-radius:10px;line-height:1.45;box-shadow:0 8px 25px #0007}
#google-auth .hint.show{display:block}
`;
document.head.appendChild(css);
const root=document.createElement("div");
root.id="google-auth";
root.innerHTML='<button id="google-login">Đăng nhập Google</button><div id="google-account" class="account" hidden><img id="google-avatar" alt=""><span id="google-name"></span><button id="google-logout">Thoát</button></div><div id="google-hint" class="hint"></div>';
document.body.appendChild(root);
const hint=document.getElementById("google-hint");
const login=document.getElementById("google-login");
const configured= firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_") &&
  firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("YOUR_") &&
  firebaseConfig.appId && !firebaseConfig.appId.startsWith("YOUR_");
if(!configured){
  hint.textContent="Cần điền Firebase Web Config trong file firebase-config.js, bật Google provider và thêm domain Render vào Authorized domains.";
  login.addEventListener("click",()=>hint.classList.toggle("show"));
}else{
  try{
    const app=initializeApp(firebaseConfig);
    const auth=getAuth(app);
    const provider=new GoogleAuthProvider();
    login.addEventListener("click",async()=>{
      login.disabled=true;
      try{await signInWithPopup(auth,provider);hint.classList.remove("show")}
      catch(e){
        const messages={
          "auth/unauthorized-domain":"Domain game chưa được thêm vào Firebase Authorized domains.",
          "auth/popup-blocked":"Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép popup.",
          "auth/popup-closed-by-user":"Bạn đã đóng cửa sổ đăng nhập."
        };
        hint.textContent=messages[e.code]||("Đăng nhập lỗi: "+e.message);
        hint.classList.add("show");
      }finally{login.disabled=false}
    });
    document.getElementById("google-logout").addEventListener("click",()=>signOut(auth));
    onAuthStateChanged(auth,user=>{
      login.hidden=!!user;
      document.getElementById("google-account").hidden=!user;
      if(user){
        document.getElementById("google-name").textContent=user.displayName||user.email||"Người chơi";
        const avatar=document.getElementById("google-avatar");
        if(user.photoURL){avatar.src=user.photoURL;avatar.hidden=false}else avatar.hidden=true;
      }
    });
  }catch(e){
    hint.textContent="Không khởi tạo được Firebase: "+e.message;
    login.addEventListener("click",()=>hint.classList.toggle("show"));
  }
}
