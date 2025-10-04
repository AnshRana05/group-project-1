// --- Auth ---
function showLogin(){
  document.getElementById("signupPage").classList.add("hidden");
  document.getElementById("loginPage").classList.remove("hidden");
}
function showSignup(){
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("signupPage").classList.remove("hidden");
}
function signup(){
  let u=document.getElementById("signupUsername").value;
  let p=document.getElementById("signupPassword").value;
  if(u&&p){
    localStorage.setItem("username",u);
    localStorage.setItem("password",p);
    alert("Signup successful! Please login.");
    showLogin();
  } else alert("Enter username & password");
}
function login(){
  let u=document.getElementById("loginUsername").value;
  let p=document.getElementById("loginPassword").value;
  if(u===localStorage.getItem("username") && p===localStorage.getItem("password")){
    alert("Login successful!");
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");
  } else alert("Invalid username or password");
}
function logout(){
  document.getElementById("appPage").classList.add("hidden");
  showLogin();
}

// --- Upload handler ---
document.getElementById("fileInput").addEventListener("change", async function(event){
  const file=event.target.files[0]; if(!file)return;
  const ext=file.name.split(".").pop().toLowerCase();
  if(ext==="txt"){
    const reader=new FileReader();
    reader.onload=e=>document.getElementById("text").value=e.target.result;
    reader.readAsText(file);
  }
  else if(ext==="pdf"){
    const reader=new FileReader();
    reader.onload=async function(e){
      const typedarray=new Uint8Array(e.target.result);
      const pdf=await pdfjsLib.getDocument(typedarray).promise;
      let textContent="";
      for(let i=1;i<=pdf.numPages;i++){
        const page=await pdf.getPage(i);
        const txt=await page.getTextContent();
        textContent+=txt.items.map(s=>s.str).join(" ")+"\n";
      }
      document.getElementById("text").value=textContent.trim();
    };
    reader.readAsArrayBuffer(file);
  }
  else { alert("Only .txt, .pdf supported directly. (.doc/.docx need backend parsing)"); }
});

// --- Preview ---
function generateNote(){
  let t=document.getElementById("text").value;
  let f=document.getElementById("font").value;
  let c=document.getElementById("color").value;
  if(!t.trim()){alert("Please enter text");return;}
  // slight tilt effect to mimic handwriting
  document.getElementById("preview").innerHTML=
    `<div style="font-family:${f};color:${c};font-size:20px;transform:rotate(${(Math.random()*2-1)}deg);">
      ${t}
    </div>`;
}
function clearPreview(){
  document.getElementById("preview").innerHTML="Your handwritten preview will appear here.";
}

// --- Download ---
async function downloadPDF(){
  const {jsPDF}=window.jspdf;
  const preview=document.getElementById("preview");
  if(!preview.innerText.trim()){alert("Nothing to download!");return;}
  const canvas=await html2canvas(preview);
  const imgData=canvas.toDataURL("image/png");
  const pdf=new jsPDF("p","mm","a4");
  const pageWidth=pdf.internal.pageSize.getWidth();
  const imgWidth=pageWidth-20;
  const imgHeight=(canvas.height*imgWidth)/canvas.width;
  pdf.addImage(imgData,"PNG",10,10,imgWidth,imgHeight);
  pdf.save("handwritten_note.pdf");
}
async function downloadImage(){
  const preview=document.getElementById("preview");
  if(!preview.innerText.trim()){alert("Nothing to download!");return;}
  const canvas=await html2canvas(preview);
  const link=document.createElement("a");
  link.href=canvas.toDataURL("image/png");
  link.download="handwritten_note.png";
  link.click();
}