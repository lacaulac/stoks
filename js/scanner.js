var fileInput = document.querySelector("#fileInput");
fileInput.onchange = function (event) {
  let bd = new BarcodeDetector();
  var rdr = new FileReader();
  rdr.onloadend = (e) => {
    console.log(e);
    let img = new Image();
    img.onload = () => {
      bd.detect(img).then((e) => {
        Alpine.store("state").adding_state.values.ean13 = e[0].rawValue;
      });
    };
    img.src = e.target.result;
  };
  rdr.readAsDataURL(document.querySelector("#fileInput").files[0]);
};
