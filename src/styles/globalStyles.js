export const GS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;1,400&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  html{overflow-x:hidden}
  body{font-family:'DM Sans',sans-serif;background:#f2ebe3;color:#1a1630;overflow-x:hidden}
  ::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#ebeeff}::-webkit-scrollbar-thumb{background:#1c146d;border-radius:3px}
  .fade-in{animation:fadeIn .5s ease forwards}
  @keyframes fadeIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @keyframes spin{to{transform:rotate(360deg)}}
  .card-hover{transition:transform .35s cubic-bezier(.4,0,.2,1),box-shadow .35s ease}
  .card-hover:hover{transform:translateY(-6px);box-shadow:0 20px 60px rgba(28,20,109,.18)}
  .img-zoom{overflow:hidden}.img-zoom img{transition:transform .5s cubic-bezier(.4,0,.2,1)}.img-zoom:hover img{transform:scale(1.07)}
  .btn{cursor:pointer;border:none;outline:none;font-family:'DM Sans',sans-serif;font-weight:500;transition:all .25s ease}.btn:active{transform:scale(.97)}
  .tag{display:inline-block;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:500;letter-spacing:.06em;text-transform:uppercase}
  .cb input{display:none}
  .cb label{display:flex;align-items:center;gap:8px;cursor:pointer;font-size:13px;color:#1a1630;padding:4px 0}
  .cb label::before{content:'';width:16px;height:16px;flex-shrink:0;border:2px solid #7a7590;border-radius:4px;transition:all .2s}
  .cb input:checked+label::before{background:#1c146d;border-color:#1c146d;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 16 16' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M13.5 3.5l-7 7-3-3' stroke='white' stroke-width='2' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-size:12px;background-position:center}
  .poster-badge{background:linear-gradient(135deg,#1c146d,#2e2580);color:white;font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;border-radius:2px}
  input,select,textarea{font-family:'DM Sans',sans-serif}

  .nav-links{display:flex;gap:3px;margin-left:10px}
  .nav-burger{display:none}
  .filters-drawer-overlay{display:none}
  .filters-btn-mobile{display:none}

  .download-menu { width: 360px; }

  @media (max-width: 600px) {
    .download-menu {
      position: fixed !important;
      left: 10px !important;
      right: 10px !important;
      top: 70px !important;
      width: auto !important;
      max-width: none !important;
      max-height: calc(100dvh - 90px);
      overflow-y: auto;
      box-sizing: border-box;
      border-radius: 14px;
    }
  }

  @media (max-width:860px){
    .nav-links{position:fixed;top:64px;left:0;right:0;flex-direction:column;gap:0;margin:0;background:rgba(28,20,109,.98);backdrop-filter:blur(16px);max-height:0;overflow:hidden;transition:max-height .3s ease;z-index:99}
    .nav-links.open{max-height:300px;border-bottom:1px solid rgba(255,255,255,.08)}
    .nav-links .btn{width:100%;text-align:left;border-radius:0;padding:14px 20px !important}
    .nav-burger{display:flex}

    .gallery-layout{display:block !important}
    .filters-aside{display:none !important}
    .filters-aside.drawer-open{
      display:block !important;
      position:fixed !important;
      top:0 !important;
      left:0 !important;
      bottom:0 !important;
      width:82% !important;
      max-width:320px !important;
      max-height:100vh !important;
      z-index:901;
      overflow-y:auto;
      border-radius:0 !important;
      animation:slideIn .28s ease forwards;
    }
    @keyframes slideIn{from{transform:translateX(-100%)}to{transform:translateX(0)}}
    .filters-drawer-overlay.open{display:block;position:fixed;inset:0;background:rgba(10,8,35,.6);z-index:900}
    .filters-btn-mobile{display:flex}
  }
`;