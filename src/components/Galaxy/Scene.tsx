import { Canvas } from '@react-three/fiber';
import { CameraControls } from '@react-three/drei';
import { Stars } from './Stars';
import { SolarSystem } from './SolarSystem';
// import { BlackHole } from './BlackHole';
import { Comet } from './Comet';
// import { Constellations } from './Constellations';
import { SidePanel } from '../UI/SidePanel';
import { TopPanel } from '../UI/TopPanel';
import { StarInfoCard } from '../UI/StarInfoCard';
import { Suspense, useRef, useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
// import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
// import { useReplySystem } from '../../hooks/useReplySystem';
// import { type ConstellationConnection } from '../../lib/constellations';
import { type StarData } from '../../data/starData';
// import { Nebula } from './Nebula';
import { AsteroidBelt } from './AsteroidBelt';
import { StarCluster } from './StarCluster';
import { GalaxyCore } from './GalaxyCore';
// import { LensFlare } from './LensFlare';

// import { DustClouds } from './DustClouds';
// import { ActiveStars } from './ActiveStars';

export const Scene = () => {
    const cameraControlsRef = useRef<CameraControls>(null);
    const [hoveredDistance, setHoveredDistance] = useState<string>("");
    const [selectedStar, setSelectedStar] = useState<{ position: THREE.Vector3; distance: string } | null>(null);
    const [confirmationMessage, setConfirmationMessage] = useState<string>("");
    const [cameraDistance, setCameraDistance] = useState(150);
    // const [starsWithReplies, setStarsWithReplies] = useState<Set<string>>(new Set());
    // const [constellationConnections, setConstellationConnections] = useState<ConstellationConnection[]>([]);
    const [activeFilter, setActiveFilter] = useState('all');

    // New state for bottom-left card
    const [selectedStarData, setSelectedStarData] = useState<StarData | null>(null);
    const [selectedStarName, setSelectedStarName] = useState<string>("");

    // Our solar system is hidden in a specific location
    const ourSolarSystemPosition = useMemo(() => {
        return new THREE.Vector3(45, 0, 35); // Hidden in a specific cluster area
    }, []);

    // Check if camera is close enough to see our solar system
    const isNearOurSolarSystem = cameraDistance < 80; // Increased from 30 to 80 for better visibility

    // 2. Add handlers for search bar
    const handleSearch = (query: string) => {
        console.log("Searching for:", query);
        // Logic to zoom to a star, or filter visible stars
        // e.g., if (query === "Earth") navigateTo(solarSystemPosition);
        if (query.toLowerCase().includes("solar") || query.toLowerCase().includes("earth")) {
            if (cameraControlsRef.current) {
                cameraControlsRef.current.setLookAt(
                    ourSolarSystemPosition.x + 5, ourSolarSystemPosition.y + 5, ourSolarSystemPosition.z + 5,
                    ourSolarSystemPosition.x, ourSolarSystemPosition.y, ourSolarSystemPosition.z,
                    true
                );
            }
            setConfirmationMessage("Navigating to Solar System...");
            setTimeout(() => setConfirmationMessage(""), 3000);
        }
    };

    const handleFilter = (filterType: string) => {
        console.log("Filter selected:", filterType);
        setActiveFilter(filterType);
    };

    const handlePlanetClick = (planetName: string) => {
        setConfirmationMessage(`Welcome to ${planetName.charAt(0).toUpperCase() + planetName.slice(1)}! This is our home.`);
        setTimeout(() => setConfirmationMessage(""), 3000);
    };

    // Update camera distance
    useEffect(() => {
        const updateDistance = () => {
            if (cameraControlsRef.current) {
                const distance = cameraControlsRef.current.camera.position.length();
                setCameraDistance(distance);
            }
        };

        const interval = setInterval(updateDistance, 100);
        return () => clearInterval(interval);
    }, []);

    // Define stable handlers before useReplySystem
    // const handleReplyGenerated = useCallback((starId: string, reply: string) => {
    //     // setStarsWithReplies(prev => new Set([...prev, starId]));
    //     setConfirmationMessage(`A cosmic reply has arrived at star ${starId}: "${reply}"`);
    //     setTimeout(() => setConfirmationMessage(""), 5000);
    // }, []);

    // const handleConstellationsUpdated = useCallback((connections: ConstellationConnection[]) => {
    //     // setConstellationConnections(connections);
    // }, []);

    // 3. Pass these STABLE functions to the hook
    /*
    const { stars } = useReplySystem({
        onReplyGenerated: handleReplyGenerated,
        onConstellationsUpdated: handleConstellationsUpdated
    });
    */

    // Create map of star positions for constellations
    /*
    const starPositions = useMemo(() => {
        const map = new Map<string, THREE.Vector3>();
        stars.forEach(star => {
            map.set(star.starId, star.position);
        });
        return map;
    }, [stars]);
    */

    // Auto-drift camera disabled to allow user control
    /*
    useEffect(() => {
        if (cameraControlsRef.current) {
            const driftAnimation = () => {
                if (cameraControlsRef.current) {
                    const controls = cameraControlsRef.current;
                    const time = Date.now() * 0.0001;

                    // Get current camera position
                    const pos = controls.camera.position;
                    const targetPos = new THREE.Vector3(
                        Math.sin(time) * 2,
                        Math.cos(time * 0.7) * 1,
                        pos.z
                    );

                    // Smoothly move to target position
                    controls.setLookAt(
                        targetPos.x, targetPos.y, targetPos.z,
                        0, 0, 0, // Always look at center
                        false // No transition for smooth drift
                    );
                };
            };

            const interval = setInterval(driftAnimation, 50); // Update every 50ms

            return () => clearInterval(interval);
        }
    }, []);
    */

    const handleStarClick = (position: THREE.Vector3, name: string) => {
        // 1. Move camera (existing logic)
        if (cameraControlsRef.current) {
            setSelectedStar({
                position,
                distance: hoveredDistance || "42 light-years"
            });
            setSelectedStarName(name); // <--- Save the name!

            // Console log to debug
            console.log("Clicked Star:", name);

            // Zoom to the star, keeping a slight distance
            cameraControlsRef.current.setLookAt(
                position.x + 5, position.y + 5, position.z + 5, // Camera position (approximated)
                position.x, position.y, position.z,             // Target position
                true                                            // Transition enabled
            );
        }
    };

    const handleStarHover = (distance: string) => {
        setHoveredDistance(distance);
    };

    return (
        <div className="w-full h-screen bg-black relative">
            {/* 3. Add TopPanel here, BEFORE Canvas */}
            <TopPanel
                onSearch={handleSearch}
                onFilterSelect={handleFilter}
            />

            <Canvas
                camera={{ position: [0, 0, 200], fov: 75 }}
            >
                <Suspense fallback={null}>
                    <fog attach="fog" args={['#000508', 50, 300]} />
                    <ambientLight intensity={0.1} color="#1a1a2e" />
                    <pointLight position={[0, 0, 0]} intensity={5} color="#FFD700" distance={200} />

                    {/* Galaxy Core */}
                    <GalaxyCore />

                    {/* Interstellar Dust */}
                    {/* <DustClouds /> */}

                    {/* Star clusters scattered through galaxy */}
                    <StarCluster position={new THREE.Vector3(30, 10, 40)} starCount={80} radius={8} />
                    <StarCluster position={new THREE.Vector3(-50, -15, 30)} starCount={60} radius={6} />
                    <StarCluster position={new THREE.Vector3(20, 20, -60)} starCount={100} radius={10} />

                    <Stars
                        onStarClick={handleStarClick}
                        onHoverDistance={handleStarHover}
                        brightenedStar={null}
                        starsWithReplies={new Set()}
                    />

                    {/* Render specific stars involved in constellations/messages */}
                    {/* <ActiveStars stars={stars} /> */}

                    {/* Render constellations lines connecting them */}
                    {/* <Constellations connections={constellationConnections} starPositions={starPositions} cameraDistance={cameraDistance} /> */}

                    {/* Volumetric Nebulae */}
                    {/* <Nebula /> */}

                    {/* Single black hole at galaxy center */}
                    {/* <BlackHole position={new THREE.Vector3(0, 0, 0)} size={3} /> */}

                    {/* Lens flare at galaxy center */}
                    {/* <LensFlare position={new THREE.Vector3(0, 0, 0)} /> */}

                    {/* Only show comets if filter is 'all' or 'comet' */}
                    {(activeFilter === 'all' || activeFilter === 'comet') && (
                        <>
                            <Comet
                                startPosition={new THREE.Vector3(-120, 40, 30)}
                                endPosition={new THREE.Vector3(90, -30, -70)}
                                speed={0.6}
                            />
                            <Comet
                                startPosition={new THREE.Vector3(-100, 20, -50)}
                                endPosition={new THREE.Vector3(100, -10, 50)}
                                speed={0.3}
                            />
                            <Comet
                                startPosition={new THREE.Vector3(80, 30, -80)}
                                endPosition={new THREE.Vector3(-60, -20, 90)}
                                speed={0.4}
                            />
                            <Comet
                                startPosition={new THREE.Vector3(60, -40, 80)}
                                endPosition={new THREE.Vector3(-80, 30, -60)}
                                speed={0.35}
                            />
                        </>
                    )}

                    {/* Our hidden solar system - only visible when zoomed in close */}
                    <SolarSystem
                        position={ourSolarSystemPosition}
                        visible={isNearOurSolarSystem}
                        onPlanetClick={handlePlanetClick}
                    />

                    {/* Asteroid belt around our solar system */}
                    {isNearOurSolarSystem && (activeFilter === 'all' || activeFilter === 'asteroid') && (
                        <AsteroidBelt
                            innerRadius={25}
                            outerRadius={30}
                            position={ourSolarSystemPosition}
                        />
                    )}

                    <CameraControls
                        ref={cameraControlsRef}
                        minDistance={10}
                        maxDistance={350}
                        dollySpeed={0.3}
                        smoothTime={1.2}
                        draggingSmoothTime={0.5}
                        azimuthRotateSpeed={0.3}
                        polarRotateSpeed={0.3}
                        // Add boundary
                        minPolarAngle={0}
                        maxPolarAngle={Math.PI}
                    />

                    {/* <EffectComposer multisampling={0}>
                        <Bloom
                            luminanceThreshold={0.15}
                            luminanceSmoothing={0.9}
                            mipmapBlur
                            intensity={2.0}
                            radius={0.8}
                        />
                        <Vignette eskil={false} offset={0.15} darkness={1.3} />
                    </EffectComposer> */}
                </Suspense>
            </Canvas>

            {/* Distance Display */}
            {hoveredDistance && (
                <div className="absolute top-4 left-4 text-white font-light text-sm opacity-70 pointer-events-none">
                    {hoveredDistance}
                </div>
            )}

            {/* Add Info Card to UI layer */}
            <StarInfoCard
                data={selectedStarData}
                onClose={() => setSelectedStarData(null)}
            />

            {/* Side Panel */}
            <SidePanel
                isOpen={selectedStar !== null}
                onClose={() => setSelectedStar(null)}
                starDistance={selectedStar?.distance || ""}
                starName={selectedStarName}
                onSendMessage={() => { }}
            />

            {/* Confirmation Message */}
            {confirmationMessage && (
                <motion.div
                    className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-white font-light text-lg pointer-events-none"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                >
                    {confirmationMessage}
                </motion.div>
            )}
        </div>
    );
};
