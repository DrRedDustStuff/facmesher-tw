(function(Scratch) {
  'use strict';

  class FaceMeshExtension {
    constructor() {
      this._faceX = 0;
      this._faceY = 0;

      // Create hidden video element
      this._video = document.createElement('video');
      this._video.width = 640;
      this._video.height = 480;
      this._video.autoplay = true;
      this._video.style.display = 'none';
      document.body.appendChild(this._video);

      // Load MediaPipe FaceMesh and Camera if not already loaded
      const mpScript = document.createElement('script');
      mpScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js';
      mpScript.onload = () => this._loadCamera();
      document.head.appendChild(mpScript);
    }

    _loadCamera() {
      const cameraScript = document.createElement('script');
      cameraScript.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
      cameraScript.onload = () => this._initFaceMesh();
      document.head.appendChild(cameraScript);
    }

    _initFaceMesh() {
      this.faceMesh = new FaceMesh.FaceMesh({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
      });

      this.faceMesh.setOptions({
        maxNumFaces: 1,
        refineLandmarks: true,
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      this.faceMesh.onResults(results => {
        if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
          const nose = results.multiFaceLandmarks[0][1]; // tip of nose
          this._faceX = nose.x;
          this._faceY = nose.y;
        }
      });

      // Start webcam
      this.camera = new Camera.Camera(this._video, {
        onFrame: async () => await this.faceMesh.send({image: this._video}),
        width: 640,
        height: 480
      });
      this.camera.start();
    }

    getInfo() {
      return {
        id: 'facemesh',
        name: 'FaceMesh',
        blocks: [
          {opcode: 'faceX', blockType: Scratch.BlockType.REPORTER, text: 'face X'},
          {opcode: 'faceY', blockType: Scratch.BlockType.REPORTER, text: 'face Y'}
        ]
      };
    }

    faceX() {
      return this._faceX;
    }

    faceY() {
      return this._faceY;
    }
  }

  Scratch.extensions.register(new FaceMeshExtension());
})(Scratch);
