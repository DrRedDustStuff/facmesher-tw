(function(Scratch){
  'use strict';

  // ------------------------
  // Minimal Camera.js helper
  // ------------------------
  class Camera {
    constructor(videoEl, options){
      this.video = videoEl;
      this.onFrame = options.onFrame;
      this.width = options.width || 640;
      this.height = options.height || 480;
    }

    async start(){
      const stream = await navigator.mediaDevices.getUserMedia({video:true});
      this.video.srcObject = stream;
      await this.video.play();
      const loop = async () => {
        await this.onFrame();
        requestAnimationFrame(loop);
      };
      loop();
    }
  }

  // ------------------------
  // Minimal FaceMesh wrapper
  // ------------------------
  class FaceMeshWrapper {
    constructor(onResults){
      this.onResults = onResults;
      this.video = document.createElement('video');
      this.video.width = 640;
      this.video.height = 480;
      this.video.autoplay = true;
      this.video.style.display = 'none';
      document.body.appendChild(this.video);

      // Load MediaPipe FaceMesh from CDN
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';
      script.onload = ()=>this._init();
      document.head.appendChild(script);
    }

    _init(){
      this.faceMesh = new FaceMesh.FaceMesh({
        locateFile: (file)=>`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });

      this.faceMesh.setOptions({maxNumFaces:1, refineLandmarks:true});
      this.faceMesh.onResults(this.onResults);

      this.camera = new Camera(this.video, {
        onFrame: async ()=>await this.faceMesh.send({image:this.video}),
        width:640,
        height:480
      });
      this.camera.start();
    }
  }

  // ------------------------
  // TurboWarp Extension
  // ------------------------
  class FaceMeshExtension {
    constructor(){
      this._faceX = 0;
      this._faceY = 0;

      // Initialize FaceMesh
      this._faceMesh = new FaceMeshWrapper(results=>{
        if(results.multiFaceLandmarks && results.multiFaceLandmarks.length>0){
          const nose = results.multiFaceLandmarks[0][1];
          this._faceX = nose.x;
          this._faceY = nose.y;
        }
      });
    }

    getInfo(){
      return {
        id:'facemesh',
        name:'FaceMesh',
        blocks:[
          {opcode:'faceX', blockType:Scratch.BlockType.REPORTER, text:'face X'},
          {opcode:'faceY', blockType:Scratch.BlockType.REPORTER, text:'face Y'}
        ]
      };
    }

    faceX(){return this._faceX;}
    faceY(){return this._faceY;}
  }

  Scratch.extensions.register(new FaceMeshExtension());

})(Scratch);
