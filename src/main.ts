import * as THREE from 'three'
import './style.css'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'



// HTML要素を安全に取得するための関数です。
function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)

  if (element === null) {
    throw new Error(`${selector} が見つかりません`)
  }

  return element
}

const app = getElement<HTMLDivElement>('#app')

app.innerHTML = `
  <main class="page">
    <section class="intro">
      <p class="eyebrow">Three.js × TypeScript</p>
      <h1>はじめての<br><span>3D Cube</span></h1>
      <p class="description">
        シーン、カメラ、ライト、立方体をTypeScriptで組み立てています。
        右の立方体は毎フレーム少しずつ回転します。
      </p>

      <dl class="concepts">
        <div>
          <dt>Scene</dt>
          <dd>3Dオブジェクトを置く空間</dd>
        </div>
        <div>
          <dt>Camera</dt>
          <dd>空間をどこから見るか</dd>
        </div>
        <div>
          <dt>Renderer</dt>
          <dd>映像をcanvasへ描画</dd>
        </div>
      </dl>
    </section>

    <section id="canvas-container" class="canvas-container" aria-label="回転する3D立方体">
      <div class="status"><span></span> Rendering</div>
    </section>
  </main>
`

const canvasContainer = getElement<HTMLElement>('#canvas-container')

// 1. Scene（シーン）: 物体やライトを置く3D空間です。
const scene = new THREE.Scene()

// 2. Camera（カメラ）: 3D空間をどこから見るか決めます。
// PerspectiveCamera(視野角, 縦横比, 手前の限界, 奥の限界)
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
camera.position.set(3, 2.2, 5)
camera.lookAt(0, 0, 0)

// 3. Renderer（レンダラー）: Sceneをcanvasへ描画します。
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.domElement.setAttribute('role', 'img')
renderer.domElement.setAttribute('aria-label', 'ゆっくり回転する緑色の3D立方体')
canvasContainer.append(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.dampingFactor = 0.25
controls.enableZoom = true
controls.zoomSpeed = 1.5

// 4. Mesh（メッシュ）= 形状（Geometry）+ 表面（Material）です。
const geometry = new THREE.SphereGeometry(1.2,32,32)

const material = new THREE.MeshStandardMaterial({
  color: 0x80ed99,
  roughness: 0.25,
  metalness: 0.08,
})
const cube = new THREE.Mesh(geometry, material)
cube.rotation.set(0.25, 0.45, 0)
cube.castShadow = true
scene.add(cube)

// 輪郭線を重ねると、立方体の形が分かりやすくなります。
const edgesGeometry = new THREE.EdgesGeometry(geometry)
const edgesMaterial = new THREE.LineBasicMaterial({ color: 0x173f2d })
const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial)
cube.add(edges)

// 5. Light（ライト）: MeshStandardMaterialには光が必要です。
const ambientLight = new THREE.HemisphereLight(0xe8fff1, 0x15251d, 2.2)
scene.add(ambientLight)

const mainLight = new THREE.DirectionalLight(0xffffff, 4)
mainLight.position.set(3, 5, 4)
mainLight.castShadow = true
scene.add(mainLight)

// 影を受ける床を置き、立方体の位置と奥行きを見やすくします。
const floorGeometry = new THREE.PlaneGeometry(20, 20)
const floorMaterial = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.18 })
const floor = new THREE.Mesh(floorGeometry, floorMaterial)
floor.rotation.x = -Math.PI / 2
floor.position.y = -1.25
floor.receiveShadow = true
scene.add(floor)

// canvasの表示サイズを親要素に合わせます。
function resizeCanvas(): void {
  const width = canvasContainer.clientWidth
  const height = canvasContainer.clientHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
}

window.addEventListener('resize', resizeCanvas)
resizeCanvas()

// 6. Animation loop: 前のフレームからの経過時間に応じて回転させます。
// deltaを使うと、端末のフレームレートが違っても回転速度がほぼ同じになります。
let previousTime = performance.now()

function animate(currentTime: number): void {

  controls.update()
  renderer.render(scene, camera)
}

renderer.setAnimationLoop(animate)
