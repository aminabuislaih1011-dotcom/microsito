const piButton = document.getElementById("piButton");
const piBurst = document.getElementById("piBurst");
if (piButton && piBurst) {
  piButton.addEventListener("click", () => {
    piBurst.textContent = "PIIIII! ✳";
    piButton.textContent = "ANCORA UNA VOLTA";
    window.setTimeout(() => { piBurst.textContent = ""; }, 1800);
  });
}
