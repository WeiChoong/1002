import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: (foodType?: string, mechanic?: string) => void;
  playSuccess: () => void;
  playLevelComplete: () => void;
  playSpecialMechanic: (mechanic: string) => void;
  playDoubleClick: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  isMuted: true, // Start muted by default
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  
  toggleMute: () => {
    const { isMuted } = get();
    const newMutedState = !isMuted;
    
    // Just update the muted state
    set({ isMuted: newMutedState });
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  playHit: (foodType?: string, mechanic?: string) => {
    const { hitSound, isMuted } = get();
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
      }
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      
      // Adjust volume and pitch based on food type and mechanic
      let volume = 0.3;
      let playbackRate = 1.0;
      
      // Different volumes for different food types
      if (foodType === "Super Ramen") volume = 0.25; // Slurping sound
      else if (foodType === "Super Burger") volume = 0.35; // Crunchy sound
      else if (foodType === "Super Cake") volume = 0.2; // Soft eating sound
      
      // Special mechanics adjust pitch
      if (mechanic === "rapid_fire") playbackRate = 1.3;
      else if (mechanic === "time_pressure") playbackRate = 1.1;
      else if (mechanic === "double_click") playbackRate = 0.9;
      
      soundClone.volume = volume;
      soundClone.playbackRate = playbackRate;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      const soundClone = successSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.4;
      soundClone.currentTime = 0;
      soundClone.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },

  playLevelComplete: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      if (isMuted) {
        console.log("Level complete sound skipped (muted)");
        return;
      }
      
      // Play success sound with higher pitch for level completion
      const soundClone = successSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.5;
      soundClone.playbackRate = 1.2; // Higher pitch for celebration
      soundClone.currentTime = 0;
      soundClone.play().catch(error => {
        console.log("Level complete sound play prevented:", error);
      });
    }
  },

  playSpecialMechanic: (mechanic: string) => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      
      // Different effects for different mechanics
      if (mechanic === 'double_click') {
        soundClone.playbackRate = 0.8; // Lower pitch for double click
      } else if (mechanic === 'time_pressure') {
        soundClone.playbackRate = 1.4; // Higher pitch for urgency
      } else if (mechanic === 'rapid_fire') {
        soundClone.playbackRate = 1.5; // Very high pitch for rapid fire
      }
      
      soundClone.play().catch(error => {
        console.log("Special mechanic sound play prevented:", error);
      });
    }
  },

  playDoubleClick: () => {
    const { hitSound, isMuted } = get();
    if (hitSound && !isMuted) {
      // Play two quick hits for double click
      const soundClone1 = hitSound.cloneNode() as HTMLAudioElement;
      const soundClone2 = hitSound.cloneNode() as HTMLAudioElement;
      
      soundClone1.volume = 0.25;
      soundClone1.playbackRate = 0.9;
      soundClone1.play().catch(() => {});
      
      setTimeout(() => {
        soundClone2.volume = 0.25;
        soundClone2.playbackRate = 0.9;
        soundClone2.play().catch(() => {});
      }, 100);
    }
  }
}));
