'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js'
import { Font, FontLoader } from 'three/examples/jsm/loaders/FontLoader.js'
import gsap from 'gsap'
import Quiz from './Quiz'

export default function MagicEightBall() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [showButton, setShowButton] = useState(false)
  const [typedText, setTypedText] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [showQuiz, setShowQuiz] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)
  const fullText = 'Let us read your AI future...'
  
  const [formData, setFormData] = useState({
    github: '',
    googleScholar: '',
    twitter: '',
    blog: '',
    linkedin: ''
  })
  
  const handleButtonClick = () => {
    setFadeOut(true)
    setTimeout(() => {
      setShowForm(true)
    }, 700) // Wait for fade out animation
  }
  
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }
  
  const handleFormSubmit = () => {
    setShowForm(false)
    setTimeout(() => {
      setShowQuiz(true)
    }, 300)
  }
  
  const handleQuizComplete = (answers: number[]) => {
    console.log('Quiz completed with answers:', answers)
    // Handle quiz completion - could show results, etc.
  }

  useEffect(() => {
    const currentMount = mountRef.current
    if (!currentMount) return

    let scene: THREE.Scene
    let camera: THREE.PerspectiveCamera
    let renderer: THREE.WebGLRenderer
    let controls: OrbitControls
    let frame: number
    let ambientLight: THREE.AmbientLight
    let pointLight: THREE.PointLight

    const loadModel = (url: string): Promise<GLTF> => {
      return new Promise((resolve, reject) => {
        new GLTFLoader().load(url, resolve, undefined, reject)
      })
    }

    const loadTexture = (url: string): Promise<THREE.Texture> => {
      return new Promise((resolve, reject) => {
        new THREE.TextureLoader().load(url, resolve, undefined, reject)
      })
    }

    const loadEnv = (url: string): Promise<THREE.DataTexture> => {
      return new Promise((resolve, reject) => {
        new RGBELoader().load(url, resolve, undefined, reject)
      })
    }

    const addScene = () => {
      scene = new THREE.Scene()
      scene.fog = new THREE.Fog(0x000000, 1, 1.4)
    }

    const addCamera = () => {
      camera = new THREE.PerspectiveCamera(90, window.innerWidth / window.innerHeight, 0.1, 1000)
      camera.position.set(0, 0, 2)
    }

    const addRenderer = () => {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
      })
      renderer.setPixelRatio(window.devicePixelRatio)
      renderer.setSize(window.innerWidth, window.innerHeight)
      currentMount.appendChild(renderer.domElement)
    }

    const addControls = () => {
      controls = new OrbitControls(camera, renderer.domElement)
      controls.enabled = false  // Disable user interaction
    }

    const addAmbientLight = () => {
      ambientLight = new THREE.AmbientLight(0xFFFFFF, 1.5)
      scene.add(ambientLight)
    }

    const addPointLight = () => {
      pointLight = new THREE.PointLight(0xFFFFFF, 20, 10)
      pointLight.position.set(3, 3, 6)
      scene.add(pointLight)
    }

    const addMevalText = async () => {
      // Calculate responsive scale based on window size
      const baseWidth = 1920 // Base resolution for scaling
      const scaleFactor = Math.min(window.innerWidth / baseWidth, 1.5) // Cap at 1.5x
      const textSize = 0.8 * scaleFactor
      // Load font
      const loader = new FontLoader()
      const font = await new Promise((resolve, reject) => {
        loader.load(
          '/fonts/jacquard12_regular.json', 
          resolve,
          // onProgress callback
          (xhr) => {
            console.log('Font loading progress:', (xhr.loaded / xhr.total * 100) + '% loaded')
          },
          // onError callback
          (error) => {
            console.error('Error loading font:', error)
            reject(error)
          }
        )
      })
      
      console.log('Font loaded successfully:', font)
      
      // Create text geometry with no depth for 2D appearance
      const textGeometry = new TextGeometry('MEVAL', {
        font: font as Font,
        size: textSize,  // Responsive size
        depth: 0,  // No depth for 2D text
        curveSegments: 12,
        bevelEnabled: false
      })
      
      // Compute normals for proper lighting
      textGeometry.computeVertexNormals()
      
      // Center the text
      textGeometry.computeBoundingBox()
      const textWidth = textGeometry.boundingBox!.max.x - textGeometry.boundingBox!.min.x
      textGeometry.translate(-textWidth / 2, 0, 0)
      
      // Use MeshBasicMaterial for guaranteed visibility (not affected by lighting)
      const textMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        fog: false,  // Exclude from fog effects
        side: THREE.DoubleSide  // Render both sides
      })
      
      const textMesh = new THREE.Mesh(textGeometry, textMaterial)
      textMesh.position.set(0, 0.9, 0.5) // Start higher up
      textMesh.name = 'mevalText'
      
      console.log('Text mesh created:', textMesh)
      console.log('Material color:', textMaterial.color)
      
      scene.add(textMesh)
      
      // Add a directional light specifically for the text
      const textLight = new THREE.DirectionalLight(0xffffff, 5)  // Increased intensity
      textLight.position.set(0, 2, 2)
      textLight.target = textMesh
      scene.add(textLight)
      
      // Add additional point light for text visibility
      const textPointLight = new THREE.PointLight(0xffffff, 3, 5)
      textPointLight.position.set(0, 1, 1)
      scene.add(textPointLight)
      
      return textMesh
    }
    
    const addBall = async () => {
      const model = await loadModel('https://assets.codepen.io/141041/magic8ball2.glb')
      const topTexture = await loadTexture('https://assets.codepen.io/141041/magic8ball-top.jpg')
      
      const dieTexture = await loadTexture('https://assets.codepen.io/141041/magic8ball-die.jpg')
      dieTexture.flipY = false
      
      const envMap = await loadEnv('https://assets.codepen.io/141041/empty_warehouse_01_1k.hdr')
      envMap.mapping = THREE.EquirectangularReflectionMapping
      
      const ball = model.scene
      const die = ball.children[7] as THREE.Mesh
      
      die.position.y = -0.625
      
      // Start with chaotic rotation values
      die.rotation.x = THREE.MathUtils.degToRad(Math.random() * 360)
      die.rotation.y = THREE.MathUtils.degToRad(Math.random() * 360)
      die.rotation.z = THREE.MathUtils.degToRad(Math.random() * 360)
      
      const window = ball.children[4] as THREE.Mesh
      
      const mesh0 = ball.children[0] as THREE.Mesh
      mesh0.material = new THREE.MeshStandardMaterial({
        fog: false,
        envMap: envMap,
        envMapIntensity: 0.1,
        map: topTexture,
        roughness: 0,
        side: THREE.DoubleSide
      })
      
      const mesh1 = ball.children[1] as THREE.Mesh
      mesh1.material = new THREE.MeshStandardMaterial({
        color: 0x000000,
        fog: false,
        envMap: envMap,
        envMapIntensity: 0.1,
        roughness: 0.1,
        metalness: 0.3,
        side: THREE.DoubleSide
      })
      
      window.material = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        fog: false,
        opacity: 0.1,
        roughness: 0,
        side: THREE.DoubleSide,
        transparent: true
      })
      
      die.material = new THREE.MeshStandardMaterial({
        map: dieTexture,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(0x0040ff),  // Blue glow
        emissiveIntensity: 2.5,  // Much stronger glow intensity
        emissiveMap: dieTexture,  // Use texture for emissive areas
      })
      
      const flatBlackMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a1a,  // Very dark blue instead of pure black
        fog: false,
        side: THREE.DoubleSide,
        roughness: 0.8,
        metalness: 0.1
      })
      
      const shinyBlackMaterial = new THREE.MeshStandardMaterial({
        color: 0x000000,
        fog: false,
        roughness: 0,
        side: THREE.DoubleSide
      })
      
      const mesh6 = ball.children[6] as THREE.Mesh
      mesh6.material = flatBlackMaterial
      const mesh2 = ball.children[2] as THREE.Mesh
      mesh2.material = shinyBlackMaterial
      const mesh3 = ball.children[3] as THREE.Mesh
      mesh3.material = shinyBlackMaterial
      const mesh5 = ball.children[5] as THREE.Mesh
      mesh5.material = shinyBlackMaterial
      
      ball.rotation.x = THREE.MathUtils.degToRad(-90)
      ball.rotation.z = THREE.MathUtils.degToRad(180)
      
      scene.add(ball)
      
      // Add Meval text
      const mevalText = await addMevalText()
      
      // Initial animation sequence
      const timeline = gsap.timeline({ delay: 1 })
      
      // Chaotic die rotation that settles
      timeline.to(die.rotation, {
        duration: 6,  // Much longer duration
        x: THREE.MathUtils.degToRad(1800 + 40),  // 5 full rotations + final position
        y: THREE.MathUtils.degToRad(1440 + 55),  // 4 full rotations + final position
        z: THREE.MathUtils.degToRad(1080),  // 3 full rotations
        ease: "power4.out"  // Strong deceleration at the end
      })
      
      // Spin ball 180 degrees with sigmoid-like easing (starting at same time)
      timeline.to(ball.rotation, {
        duration: 3,
        z: `+=${THREE.MathUtils.degToRad(180)}`,
        ease: "power3.inOut"  // Stronger S-curve with more pronounced acceleration/deceleration
      }, 0)  // Start at the same time as die animation
      
      // Move text behind and scale it as we zoom
      timeline.to(mevalText.position, {
        duration: 3,
        z: -1.5,  // Move behind the ball
        y: 1.5,   // Keep it higher up
        ease: "power2.inOut"
      }, 1.5)
      
      timeline.to(mevalText.scale, {
        duration: 3,
        x: 1.5,
        y: 1.5,
        z: 1.5,
        ease: "power2.inOut"
      }, 1.5)
      
      // Then zoom in
      timeline.to(camera.position, {
        duration: 2,
        z: 1.2,
        ease: "power3.inOut",
        onComplete: () => {
          setShowButton(true)  // Show button after zoom completes
          // Start typewriter effect
          let charIndex = 0
          const typeInterval = setInterval(() => {
            if (charIndex < fullText.length) {
              setTypedText(fullText.slice(0, charIndex + 1))
              charIndex++
            } else {
              clearInterval(typeInterval)
            }
          }, 50)  // Type one character every 50ms
        }
      }, 2)  // Start 2 seconds after timeline begins
      
      // Add a subtle pulsing glow animation to the die
      gsap.to(die.material, {
        emissiveIntensity: 3.5,  // Pulse to even brighter
        duration: 2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: 7  // Start after initial animations
      })
      
      // Continuous rotation function (currently disabled)
      // const rotateBall = () => {
      //   gsap.to(ball.rotation, {
      //     ease: "Power1.inOut",
      //     delay: 1,
      //     duration: 3,
      //     z: `+=${THREE.MathUtils.degToRad(180)}`,
      //     onComplete() {
      //       rotateBall()
      //     }
      //   })
      // }
      // rotateBall()
    }

    const render = () => {
      frame = requestAnimationFrame(render)
      renderer.render(scene, camera)
    }

    const startRendering = () => {
      render()
    }

    const resize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      
      // Update MEVAL text scale on resize
      const mevalText = scene.getObjectByName('mevalText')
      if (mevalText) {
        const baseWidth = 1920
        const scaleFactor = Math.min(window.innerWidth / baseWidth, 1.5)
        mevalText.scale.set(scaleFactor, scaleFactor, scaleFactor)
      }
    }

    const initializeThree = async () => {
      addScene()
      addCamera()
      addRenderer()
      addControls()
      addAmbientLight()
      addPointLight()
      await addBall()
      startRendering()
    }

    initializeThree()

    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
      if (frame) cancelAnimationFrame(frame)
      if (currentMount && renderer) {
        currentMount.removeChild(renderer.domElement)
      }
      renderer?.dispose()
    }
  }, [])

  return (
    <div className="fixed inset-0 w-full h-full" style={{
      background: 'radial-gradient(circle at 50% 50%, #383691, #333 100%)'
    }}>
      {/* Magic 8 Ball View */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div 
          ref={mountRef} 
          className="absolute inset-0 w-full h-full"
        />
        
        {/* Typed text above the die */}
        <div
          className={`absolute top-20 left-1/2 transform -translate-x-1/2 text-white text-5xl font-jacquard tracking-wider transition-opacity duration-500 w-full text-center px-8 ${
            typedText ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            textShadow: '0 0 20px rgba(102, 126, 234, 0.5), 0 0 40px rgba(118, 75, 162, 0.3)',
            letterSpacing: '0.15em'
          }}
        >
          {typedText}
        </div>
        
        {/* Glowing button */}
        <button
          className={`absolute bottom-20 left-1/2 transform -translate-x-1/2 px-12 py-5 rounded-full text-white font-jacquard transition-all duration-700 ${
            showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: showButton ? '0 0 40px rgba(102, 126, 234, 0.6), 0 0 80px rgba(118, 75, 162, 0.4), 0 8px 32px rgba(0, 0, 0, 0.3)' : 'none',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            fontSize: '24px',
            letterSpacing: '0.1em',
          }}
          onClick={handleButtonClick}
        >
          <span className="flex items-center justify-center">
            Eval Yourself
          </span>
        </button>
      </div>
      
      {/* Form View */}
      {showForm && !showQuiz && (
        <div className={`absolute inset-0 flex items-center justify-center p-8 transition-opacity duration-700 ${showForm ? 'opacity-100' : 'opacity-0'}`}>
          <div className="max-w-2xl w-full">
            <h2 className="text-4xl font-jacquard text-white text-center mb-12" style={{
              textShadow: '0 0 20px rgba(102, 126, 234, 0.5)',
              letterSpacing: '0.1em'
            }}>
              The Seer requires scrolls...
            </h2>
            
            <div className="space-y-6">
              {[
                { field: 'github', label: 'GitHub', placeholder: 'github.com/username' },
                { field: 'googleScholar', label: 'Google Scholar', placeholder: 'scholar.google.com/citations?user=...' },
                { field: 'twitter', label: 'Twitter', placeholder: '@username' },
                { field: 'blog', label: 'Blog', placeholder: 'yourblog.com' },
                { field: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/username' }
              ].map(({ field, label, placeholder }) => (
                <div key={field}>
                  <label className="block text-white text-lg mb-2 font-jacquard" style={{
                    letterSpacing: '0.05em'
                  }}>
                    {label}
                  </label>
                  <input
                    type="text"
                    placeholder={placeholder}
                    value={formData[field as keyof typeof formData]}
                    onChange={(e) => handleInputChange(field, e.target.value)}
                    className="w-full px-6 py-4 rounded-full bg-white/10 backdrop-blur-md text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-purple-400 transition-all duration-300"
                    style={{
                      boxShadow: '0 0 20px rgba(102, 126, 234, 0.2)',
                    }}
                  />
                </div>
              ))}
            </div>
            
            <button
              onClick={handleFormSubmit}
              className="mt-10 w-full px-12 py-5 rounded-full text-white font-jacquard text-xl transition-all duration-300 hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                boxShadow: '0 0 40px rgba(102, 126, 234, 0.6), 0 0 80px rgba(118, 75, 162, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                letterSpacing: '0.1em',
              }}
            >
              Submit to the Oracle
            </button>
          </div>
        </div>
      )}
      
      {/* Quiz View */}
      {showQuiz && (
        <Quiz onComplete={handleQuizComplete} />
      )}
    </div>
  )
}
