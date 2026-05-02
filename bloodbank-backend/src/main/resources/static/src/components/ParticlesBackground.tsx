import React from 'react'
import './Particles.css'
// @ts-ignore
import Particles from './Particles'

const ParticlesBackground: React.FC = () => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <div style={{ width: '1080px', height: '1080px', position: 'relative' }}>
        <Particles
          particleCount={290}
          particleSpread={16}
          speed={0.25}
          particleColors={['#ffffff']}
          moveParticlesOnHover
          particleHoverFactor={1}
          alphaParticles={false}
          particleBaseSize={100}
          sizeRandomness={1.1}
          cameraDistance={20}
          disableRotation={false}
        />
      </div>
    </div>
  )
}

export default ParticlesBackground
