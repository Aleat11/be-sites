import type { Object3DNode } from "@react-three/fiber";
import type { AfterimagePass, UnrealBloomPass } from "three-stdlib";

// drei Effects registers these passes at runtime. Declare them so the
// JSX in Aquaria.tsx typechecks.
declare module "@react-three/fiber" {
  interface ThreeElements {
    unrealBloomPass: Object3DNode<UnrealBloomPass, typeof UnrealBloomPass>;
    afterimagePass: Object3DNode<AfterimagePass, typeof AfterimagePass>;
  }
}
