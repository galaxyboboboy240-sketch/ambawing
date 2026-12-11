import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {
  CleaningToolType,
  DecorationId,
  DirtSpotKind,
  FRUIT_SHELF_CATALOG,
  PRODUCT_LIST,
  PRODUCTS,
  ProductDef,
  ProductId,
  SHELF_CATALOG,
  ShelfCategory,
  ShelfTier,
} from '../types/game';
import {
  createAwningTexture,
  createCardboardTexture,
  createClockFaceTexture,
  createComputerScreenTexture,
  createContactShadowTexture,
  createConveyorTexture,
  createExteriorStoreSignTexture,
  createGalleryArtTexture,
  createQrisStandTexture,
  createSignTexture,
  createWoodGrainTexture,
  drawPosScreenCanvas,
  drawPriceTagAtlasCell,
  drawPriceTagScratchCell,
  drawProductLabelAtlasCell,
} from './textures';

export interface ShelfSlotRef {
  shelfIndex: number;
  slotIndex: number;
  atlasCellIndex: number;
  category: ShelfCategory;
  productId: ProductId | null;
  count: number;
  maxCount: number;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  priceTagMesh: THREE.Mesh;
  itemAnchors: THREE.Vector3[];
  itemMeshes: THREE.Group[];
}

export interface FridgeUnitResult {
  group: THREE.Group;
  slots: ShelfSlotRef[];
  doorPivot: THREE.Group;
  doorHitMesh: THREE.Mesh;
  doorPivotRight?: THREE.Group;
  doorHitMeshRight?: THREE.Mesh;
  height: number;
  width: number;
  depth: number;
}

export interface CheckoutRig {
  counterIndex: 0 | 1;
  group: THREE.Group;
  posCanvas: HTMLCanvasElement;
  posTexture: THREE.CanvasTexture;
  cashDrawerMesh: THREE.Mesh;
  cardTerminalMesh: THREE.Mesh;
  qrisStandMesh: THREE.Mesh;
  conveyorTexture: THREE.CanvasTexture;
  beltStartLocal: THREE.Vector3;
  beltEndLocal: THREE.Vector3;
  baggingBaseX: number;
  baggingStepX: number;
  itemSpots: THREE.Vector3[];
}

export interface CustomerMeshParts {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  shirtMeshes: THREE.Mesh[];
  hairMesh: THREE.Mesh;
  basketGroup: THREE.Group;
  basketItemsGroup: THREE.Group;
  statusMesh: THREE.Mesh;
  patienceGroup: THREE.Group;
  patienceFillMesh: THREE.Mesh;
  patienceFillMat: THREE.MeshBasicMaterial;
  reactionSprite: THREE.Sprite;
  reactionCanvas: HTMLCanvasElement;
  reactionTexture: THREE.CanvasTexture;
}

export interface ProductPartTemplate {
  key: string;
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
  colorHex?: number;
  labelUvRect?: [number, number, number, number];
}

export interface RemotePlayerMeshParts {
  group: THREE.Group;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  heldBoxGroup: THREE.Group;
  heldToolGroup: THREE.Group;
  nametagSprite: THREE.Sprite;
  nametagTexture: THREE.CanvasTexture;
}

export function createSurfaceMaterial(
  params: THREE.MeshStandardMaterialParameters,
  fastShader: boolean
): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial {
  if (!fastShader) {
    return new THREE.MeshStandardMaterial(params);
  }
  const { roughness: _r, metalness: _m, ...lambertParams } = params;
  return new THREE.MeshLambertMaterial(lambertParams);
}

export class ModelFactory {
  private anisotropy: number;
  private environmentActive = false;
  private fastShader = false;
  private cardboardTex: Partial<Record<ProductId, THREE.CanvasTexture>> = {};
  private sharedTextures = new Map<string, THREE.Texture>();
  private shadowTex: THREE.CanvasTexture;
  private readonly priceAtlasCols = 8;
  private readonly priceAtlasRows = 24;
  private readonly priceAtlasCellW: number;
  private readonly priceAtlasCellH: number;
  private priceAtlasCanvas: HTMLCanvasElement;
  private priceAtlasTex: THREE.CanvasTexture;
  private priceAtlasUploadedOnce = false;
  private priceSlotStates: {
    key: string;
    product: ProductDef | null;
    price: number;
    stockCount: number;
    maxCount: number;
  }[] = [];
  private dirtyPriceCells = new Set<number>();
  private priceScratchCanvas: HTMLCanvasElement;
  private priceScratchTex: THREE.CanvasTexture;
  private readonly labelAtlasCols = 10;
  private readonly labelAtlasCellSize: number;
  private labelAtlasCanvas: HTMLCanvasElement;
  private labelAtlasTex: THREE.CanvasTexture;
  private productLabelCellMap = new Map<ProductId, number>();
  private sharedGeos = new Map<string, THREE.BufferGeometry>();
  private sharedMats = new Map<string, THREE.Material>();
  private productPartTemplates: Partial<Record<ProductId, ProductPartTemplate[]>> = {};

  constructor(
    anisotropy: number,
    environmentActive = false,
    fastShader = false,
    lowAtlasRes = false,
    lowPriceAtlas = false
  ) {
    this.anisotropy = Math.max(1, anisotropy);
    this.environmentActive = environmentActive;
    this.fastShader = fastShader;
    this.shadowTex = createContactShadowTexture();

    const atlasSize = lowAtlasRes || lowPriceAtlas ? 1024 : 2048;
    this.priceAtlasCellW = Math.floor(atlasSize / this.priceAtlasCols);
    this.priceAtlasCellH = Math.floor(atlasSize / this.priceAtlasRows);
    this.priceAtlasCanvas = document.createElement('canvas');
    this.priceAtlasCanvas.width = atlasSize;
    this.priceAtlasCanvas.height = atlasSize;
    this.priceAtlasTex = new THREE.CanvasTexture(this.priceAtlasCanvas);
    this.priceAtlasTex.colorSpace = THREE.SRGBColorSpace;
    this.priceAtlasTex.anisotropy = 1;
    this.priceAtlasTex.generateMipmaps = false;
    this.priceAtlasTex.minFilter = THREE.LinearFilter;
    this.priceAtlasTex.magFilter = THREE.LinearFilter;

    this.priceScratchCanvas = document.createElement('canvas');
    this.priceScratchCanvas.width = this.priceAtlasCellW;
    this.priceScratchCanvas.height = this.priceAtlasCellH;
    this.priceScratchTex = new THREE.CanvasTexture(this.priceScratchCanvas);
    this.priceScratchTex.colorSpace = THREE.SRGBColorSpace;
    this.priceScratchTex.generateMipmaps = false;
    this.priceScratchTex.minFilter = THREE.LinearFilter;
    this.priceScratchTex.magFilter = THREE.LinearFilter;

    const labelAtlasSize = lowAtlasRes ? 1024 : 2048;
    this.labelAtlasCellSize = Math.floor(labelAtlasSize / this.labelAtlasCols);
    this.labelAtlasCanvas = document.createElement('canvas');
    this.labelAtlasCanvas.width = labelAtlasSize;
    this.labelAtlasCanvas.height = labelAtlasSize;
    let labelCellIdx = 0;
    for (let i = 0; i < PRODUCT_LIST.length; i++) {
      const def = PRODUCT_LIST[i];
      if (def.category === 'fruit') continue;
      this.productLabelCellMap.set(def.id, labelCellIdx);
      drawProductLabelAtlasCell(
        this.labelAtlasCanvas,
        labelCellIdx,
        this.labelAtlasCols,
        this.labelAtlasCellSize,
        this.labelAtlasCellSize,
        def
      );
      labelCellIdx++;
    }
    this.labelAtlasTex = new THREE.CanvasTexture(this.labelAtlasCanvas);
    this.labelAtlasTex.colorSpace = THREE.SRGBColorSpace;
    this.labelAtlasTex.anisotropy = this.anisotropy;
    this.labelAtlasTex.minFilter = lowAtlasRes
      ? THREE.LinearMipmapNearestFilter
      : THREE.LinearMipmapLinearFilter;
    this.labelAtlasTex.magFilter = THREE.LinearFilter;
    this.labelAtlasTex.generateMipmaps = true;
    this.labelAtlasTex.needsUpdate = true;
  }

  private mat(
    params: THREE.MeshStandardMaterialParameters
  ): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial {
    return createSurfaceMaterial(params, this.fastShader);
  }

  private mergePartGeos(
    parts: {
      geo: THREE.BufferGeometry;
      pos?: [number, number, number];
      rot?: [number, number, number];
      scale?: [number, number, number];
    }[]
  ): THREE.BufferGeometry {
    const tempGeos: THREE.BufferGeometry[] = [];
    const matrix = new THREE.Matrix4();
    const posVec = new THREE.Vector3();
    const euler = new THREE.Euler();
    const quat = new THREE.Quaternion();
    const scaleVec = new THREE.Vector3();

    for (const part of parts) {
      const g = part.geo.index ? part.geo : part.geo.toNonIndexed();
      posVec.set(...(part.pos ?? [0, 0, 0]));
      euler.set(...(part.rot ?? [0, 0, 0]));
      quat.setFromEuler(euler);
      scaleVec.set(...(part.scale ?? [1, 1, 1]));
      matrix.compose(posVec, quat, scaleVec);
      g.applyMatrix4(matrix);
      tempGeos.push(g);
    }

    const merged = mergeGeometries(tempGeos, false);
    for (const p of parts) p.geo.dispose();
    for (const tg of tempGeos) tg.dispose();
    return merged ?? new THREE.BoxGeometry(0.01, 0.01, 0.01);
  }

  public setEnvironmentActive(active: boolean) {
    this.environmentActive = active;
    this.sharedMats.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial) {
        if (m.userData.origMetalness === undefined) {
          m.userData.origMetalness = m.metalness;
        }
        m.metalness = active
          ? m.userData.origMetalness
          : Math.min(m.userData.origMetalness, 0.25);
      }
    });
  }

  public updateAnisotropy(anisotropy: number, trilinear = true) {
    this.anisotropy = Math.max(1, anisotropy);
    const minFilter = trilinear
      ? THREE.LinearMipmapLinearFilter
      : THREE.LinearMipmapNearestFilter;
    const applyFilter = (t: THREE.Texture | undefined) => {
      if (!t || !t.generateMipmaps) return;
      if (t.anisotropy !== this.anisotropy || t.minFilter !== minFilter) {
        t.anisotropy = this.anisotropy;
        t.minFilter = minFilter;
        t.needsUpdate = true;
      }
    };
    applyFilter(this.labelAtlasTex);
    this.sharedTextures.forEach((t) => applyFilter(t));
    Object.values(this.cardboardTex).forEach((t) => applyFilter(t));
  }

  public updatePriceTagSlot(
    cellIndex: number,
    product: ProductDef | null,
    price: number,
    stockCount: number,
    maxCount = 6
  ) {
    const key = product ? `${product.id}:${price}:${stockCount}:${maxCount}` : 'empty';
    const existing = this.priceSlotStates[cellIndex];
    if (existing && existing.key === key) {
      return;
    }
    this.priceSlotStates[cellIndex] = { key, product, price, stockCount, maxCount };
    drawPriceTagAtlasCell(
      this.priceAtlasCanvas,
      cellIndex,
      this.priceAtlasCols,
      this.priceAtlasCellW,
      this.priceAtlasCellH,
      product,
      price,
      stockCount,
      maxCount
    );
    this.dirtyPriceCells.add(cellIndex);
  }

  public flushPriceAtlas(renderer?: THREE.WebGLRenderer) {
    if (this.dirtyPriceCells.size === 0) return;

    if (!this.priceAtlasUploadedOnce || !renderer || this.dirtyPriceCells.size > 8) {
      this.priceAtlasTex.needsUpdate = true;
      this.priceAtlasUploadedOnce = true;
      this.dirtyPriceCells.clear();
      return;
    }

    const atlasH = this.priceAtlasCanvas.height;
    const dstPos = new THREE.Vector2();
    for (const cellIndex of this.dirtyPriceCells) {
      const slotState = this.priceSlotStates[cellIndex];
      if (!slotState) continue;
      drawPriceTagScratchCell(
        this.priceScratchCanvas,
        slotState.product,
        slotState.price,
        slotState.stockCount,
        slotState.maxCount
      );
      const col = cellIndex % this.priceAtlasCols;
      const row = Math.floor(cellIndex / this.priceAtlasCols);
      dstPos.set(
        col * this.priceAtlasCellW,
        atlasH - (row + 1) * this.priceAtlasCellH
      );
      renderer.copyTextureToTexture(this.priceScratchTex, this.priceAtlasTex, null, dstPos);
    }
    this.dirtyPriceCells.clear();
  }

  private getPriceTagGeo(cellIndex: number): THREE.BufferGeometry {
    return this.getGeo(`priceTagAtlasGeo:${cellIndex}`, () => {
      const geo = new THREE.PlaneGeometry(0.38, 0.14);
      const col = cellIndex % this.priceAtlasCols;
      const row = Math.floor(cellIndex / this.priceAtlasCols);
      const atlasW = this.priceAtlasCanvas.width;
      const atlasH = this.priceAtlasCanvas.height;
      const padU = 1.5 / atlasW;
      const padV = 1.5 / atlasH;
      const cellU = this.priceAtlasCellW / atlasW;
      const cellV = this.priceAtlasCellH / atlasH;

      const uMin = col * cellU + padU;
      const uMax = (col + 1) * cellU - padU;
      const vMax = 1 - row * cellV - padV;
      const vMin = 1 - (row + 1) * cellV + padV;

      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i);
        const v = uv.getY(i);
        uv.setXY(i, uMin + u * (uMax - uMin), vMin + v * (vMax - vMin));
      }
      uv.needsUpdate = true;
      return geo;
    });
  }

  private getPriceTagMat(): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial {
    return this.getMat('priceTagAtlasMat', () =>
      this.mat({
        map: this.priceAtlasTex,
        roughness: 0.4,
      })
    );
  }

  private getSharedTexture<T extends THREE.Texture>(key: string, create: () => T): T {
    let tex = this.sharedTextures.get(key) as T | undefined;
    if (!tex) {
      tex = create();
      this.sharedTextures.set(key, tex);
    }
    return tex;
  }

  private getGeo<T extends THREE.BufferGeometry>(key: string, create: () => T): T {
    let geo = this.sharedGeos.get(key) as T | undefined;
    if (!geo) {
      geo = create();
      geo.userData.shared = true;
      this.sharedGeos.set(key, geo);
    }
    return geo;
  }

  private getMat<T extends THREE.Material>(key: string, create: () => T): T {
    let mat = this.sharedMats.get(key) as T | undefined;
    if (!mat) {
      mat = create();
      mat.userData.shared = true;
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.userData.origMetalness = mat.metalness;
        if (!this.environmentActive) {
          mat.metalness = Math.min(mat.metalness, 0.25);
        }
      }
      this.sharedMats.set(key, mat);
    }
    return mat;
  }

  public getHiddenHitMat(): THREE.MeshBasicMaterial {
    return this.getMat('hiddenHit', () => new THREE.MeshBasicMaterial({ visible: false }));
  }

  public getCrateHitGeo(): THREE.BufferGeometry {
    return this.getGeo('crateHitGeo', () => new THREE.BoxGeometry(0.74, 0.52, 0.62));
  }

  public getCheckoutItemHitGeo(): THREE.BufferGeometry {
    return this.getGeo('checkoutItemHitGeo', () => new THREE.BoxGeometry(0.36, 0.44, 0.36));
  }

  public dispose() {
    this.sharedGeos.forEach((g) => g.dispose());
    this.sharedGeos.clear();
    this.sharedMats.forEach((m) => m.dispose());
    this.sharedMats.clear();
    this.sharedTextures.forEach((t) => t.dispose());
    this.sharedTextures.clear();
    Object.values(this.cardboardTex).forEach((t) => t?.dispose());
    this.labelAtlasTex.dispose();
    this.priceScratchTex.dispose();
    this.priceAtlasTex.dispose();
    this.shadowTex.dispose();
  }

  private getProductLabelUvRect(productId: ProductId): [number, number, number, number] {
    const cellIndex = this.productLabelCellMap.get(productId) ?? 0;
    const col = cellIndex % this.labelAtlasCols;
    const row = Math.floor(cellIndex / this.labelAtlasCols);
    const atlasW = this.labelAtlasCanvas.width;
    const atlasH = this.labelAtlasCanvas.height;
    const padPx = 1.5;
    const uMin = (col * this.labelAtlasCellSize + padPx) / atlasW;
    const uSpan = (this.labelAtlasCellSize - padPx * 2) / atlasW;
    const vMin = 1 - ((row + 1) * this.labelAtlasCellSize - padPx) / atlasH;
    const vSpan = (this.labelAtlasCellSize - padPx * 2) / atlasH;
    return [uMin, vMin, uSpan, vSpan];
  }

  private getLabelAtlasMat(
    variant: 'std' | 'coffee' | 'can' = 'std'
  ): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial {
    return this.getMat(`labelAtlas:${variant}`, () => {
      if (variant === 'coffee') {
        return this.mat({ map: this.labelAtlasTex, roughness: 0.45, metalness: 0.15 });
      }
      if (variant === 'can') {
        return this.mat({ map: this.labelAtlasTex, roughness: 0.25, metalness: 0.35 });
      }
      return this.mat({ map: this.labelAtlasTex, roughness: 0.38 });
    });
  }

  private getInstancedLabelAtlasMat(
    variant: 'std' | 'coffee' | 'can' = 'std'
  ): THREE.MeshStandardMaterial | THREE.MeshLambertMaterial {
    return this.getMat(`labelAtlasInst:${variant}`, () => {
      const m =
        variant === 'coffee'
          ? this.mat({ map: this.labelAtlasTex, roughness: 0.45, metalness: 0.15 })
          : variant === 'can'
            ? this.mat({ map: this.labelAtlasTex, roughness: 0.25, metalness: 0.35 })
            : this.mat({ map: this.labelAtlasTex, roughness: 0.38 });
      m.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <uv_pars_vertex>',
            '#include <uv_pars_vertex>\nattribute vec4 aLabelUvRect;'
          )
          .replace(
            '#include <uv_vertex>',
            '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = aLabelUvRect.xy + vMapUv * aLabelUvRect.zw;\n#endif'
          );
      };
      m.customProgramCacheKey = () => 'product_label_atlas_instanced_v1';
      return m;
    });
  }

  private getAtlasUvGeo(
    baseGeoKey: string,
    productId: ProductId,
    createBase: () => THREE.BufferGeometry
  ): THREE.BufferGeometry {
    return this.getGeo(`${baseGeoKey}:atlas:${productId}`, () => {
      const baseGeo = this.getGeo(baseGeoKey, createBase);
      const geo = baseGeo.clone();
      const [uMin, vMin, uSpan, vSpan] = this.getProductLabelUvRect(productId);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uMin + uv.getX(i) * uSpan, vMin + uv.getY(i) * vSpan);
      }
      uv.needsUpdate = true;
      return geo;
    });
  }

  private getCardboardTex(productId: ProductId): THREE.CanvasTexture {
    if (!this.cardboardTex[productId]) {
      this.cardboardTex[productId] = createCardboardTexture(
        this.anisotropy,
        PRODUCTS[productId]
      );
    }
    return this.cardboardTex[productId]!;
  }

  public createContactShadow(width: number, depth: number, opacity = 0.4): THREE.Mesh {
    const geo = this.getGeo(`shadow:${width.toFixed(2)}:${depth.toFixed(2)}`, () => {
      const g = new THREE.PlaneGeometry(width, depth);
      g.rotateX(-Math.PI / 2);
      return g;
    });
    const mat = this.getMat(`shadowMat:${opacity.toFixed(2)}`, () =>
      new THREE.MeshBasicMaterial({
        map: this.shadowTex,
        transparent: true,
        depthWrite: false,
        opacity,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.008;
    return mesh;
  }

  private parseHexColor(hex: string): number {
    return Number.parseInt(hex.startsWith('#') ? hex.slice(1) : hex, 16) || 0xffffff;
  }

  private getBottleColor(productId: ProductId): number | null {
    switch (productId) {
      case 'juice':
        return 0xf97316;
      case 'cooking_oil':
        return 0xeab308;
      case 'soy_sauce':
        return 0x29150a;
      case 'chili_sauce':
        return 0xdc2626;
      case 'honey':
        return 0xd97706;
      case 'coffee_milk':
        return 0x6b4423;
      case 'soy_milk':
        return 0xfef3c7;
      case 'mayonnaise':
        return 0xfef9c3;
      case 'tea_bottle':
        return 0x92400e;
      case 'mineral_water':
        return 0xe0f2fe;
      case 'matcha_latte':
        return 0x22c55e;
      case 'lychee_tea':
        return 0xfda4af;
      case 'mango_juice':
        return 0xf59e0b;
      case 'isotonic_drink':
        return 0x7dd3fc;
      case 'lemon_tea':
        return 0xfacc15;
      case 'taro_milk':
        return 0x9333ea;
      case 'thai_tea':
        return 0xea580c;
      case 'yogurt_drink':
        return 0xdb2777;
      case 'green_tea_honey':
        return 0x22c55e;
      case 'guava_juice':
        return 0xf43f5e;
      case 'vanilla_latte':
        return 0xfde68a;
      case 'banana_milk':
        return 0xfef08a;
      case 'kiwi_juice':
        return 0x84cc16;
      case 'berry_smoothie':
        return 0x9333ea;
      case 'oolong_tea':
        return 0xb45309;
      case 'olive_oil':
        return 0x84cc16;
      case 'maple_syrup':
        return 0x92400e;
      case 'bbq_sauce':
        return 0x5c1d0c;
      case 'cold_brew':
        return 0x3b180c;
      case 'peach_tea':
        return 0xfb923c;
      default:
        return null;
    }
  }

  private isCartonDrink(productId: ProductId): boolean {
    return (
      productId === 'milk' ||
      productId === 'chocolate_milk' ||
      productId === 'strawberry_milk' ||
      productId === 'almond_milk' ||
      productId === 'apple_juice' ||
      productId === 'oat_milk' ||
      productId === 'melon_milk' ||
      productId === 'cranberry_juice'
    );
  }

  // Multi-part procedural 3D product models (bottom-center pivot at y=0, shared geos/mats)
  public createProductMesh(productId: ProductId, scale = 1): THREE.Group {
    const group = new THREE.Group();
    const def = PRODUCTS[productId];
    const cylSeg = this.fastShader ? 8 : 12;
    const capSeg = this.fastShader ? 6 : 10;
    const bottleColor = this.getBottleColor(productId);

    if (this.isCartonDrink(productId)) {
      const bodyMat = this.getMat('milkBody', () =>
        this.mat({ color: 0xf8fafc, roughness: 0.45, metalness: 0.05 })
      );
      const body = new THREE.Mesh(
        this.getGeo('milkBodyGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.13)),
        bodyMat
      );
      body.position.y = 0.11;
      group.add(body);

      const label = new THREE.Mesh(
        this.getAtlasUvGeo('milkLabelGeo', productId, () => new THREE.PlaneGeometry(0.115, 0.18)),
        this.getLabelAtlasMat('std')
      );
      label.position.set(0, 0.11, 0.066);
      group.add(label);

      const topMat = this.getMat(`top:${productId}`, () =>
        this.mat({ color: def.primaryColor, roughness: 0.5 })
      );
      const gable = new THREE.Mesh(
        this.getGeo('milkGableGeo', () => new THREE.ConeGeometry(0.09, 0.06, 4)),
        topMat
      );
      gable.rotation.y = Math.PI / 4;
      gable.position.y = 0.25;
      group.add(gable);

      const capMat = this.getMat('whiteCap', () =>
        this.mat({ color: 0xffffff, roughness: 0.28 })
      );
      const cap = new THREE.Mesh(
        this.getGeo('milkCapGeo', () => new THREE.CylinderGeometry(0.02, 0.02, 0.025, capSeg)),
        capMat
      );
      cap.position.set(0.02, 0.255, 0.025);
      group.add(cap);
    } else if (productId === 'bread') {
      const crustMat = this.getMat('breadCrust', () =>
        this.mat({ color: 0xd97706, roughness: 0.85 })
      );
      const loaf = new THREE.Mesh(
        this.getGeo('breadLoafGeo', () => new THREE.BoxGeometry(0.22, 0.13, 0.13)),
        crustMat
      );
      loaf.position.y = 0.065;
      group.add(loaf);

      const crownMat = this.getMat('breadCrown', () =>
        this.mat({ color: 0xb45309, roughness: 0.8 })
      );
      const topCrown = new THREE.Mesh(
        this.getGeo('breadCrownGeo', () => new THREE.CylinderGeometry(0.065, 0.065, 0.215, 10)),
        crownMat
      );
      topCrown.rotation.z = Math.PI / 2;
      topCrown.position.y = 0.125;
      group.add(topCrown);

      const wrapperBand = new THREE.Mesh(
        this.getAtlasUvGeo('breadBandGeo', productId, () => new THREE.BoxGeometry(0.11, 0.145, 0.138)),
        this.getLabelAtlasMat('std')
      );
      wrapperBand.position.y = 0.08;
      group.add(wrapperBand);
    } else if (productId === 'coffee') {
      const cylinder = new THREE.Mesh(
        this.getAtlasUvGeo('coffeeCylGeo', productId, () => new THREE.CylinderGeometry(0.068, 0.068, 0.21, 14)),
        this.getLabelAtlasMat('coffee')
      );
      cylinder.position.y = 0.105;
      group.add(cylinder);

      const rimMat = this.getMat('coffeeRim', () =>
        this.mat({ color: 0x27272a, roughness: 0.25, metalness: 0.8 })
      );
      const lid = new THREE.Mesh(
        this.getGeo('coffeeLidGeo', () => new THREE.CylinderGeometry(0.072, 0.072, 0.03, 14)),
        rimMat
      );
      lid.position.y = 0.22;
      group.add(lid);

      const baseRing = new THREE.Mesh(
        this.getGeo('coffeeBaseGeo', () => new THREE.CylinderGeometry(0.07, 0.07, 0.015, 14)),
        rimMat
      );
      baseRing.position.y = 0.008;
      group.add(baseRing);
    } else if (bottleColor !== null) {
      const bottleMat = this.getMat(`bottleBody:${productId}`, () =>
        this.mat({ color: bottleColor, roughness: 0.25, metalness: 0.05 })
      );
      const body = new THREE.Mesh(
        this.getGeo('juiceBodyGeo', () => new THREE.CylinderGeometry(0.058, 0.06, 0.16, cylSeg)),
        bottleMat
      );
      body.position.y = 0.08;
      group.add(body);

      const neck = new THREE.Mesh(
        this.getGeo('juiceNeckGeo', () => new THREE.CylinderGeometry(0.025, 0.058, 0.06, cylSeg)),
        bottleMat
      );
      neck.position.y = 0.19;
      group.add(neck);

      const labelBand = new THREE.Mesh(
        this.getAtlasUvGeo('juiceLabelGeo', productId, () => new THREE.CylinderGeometry(0.061, 0.061, 0.09, cylSeg)),
        this.getLabelAtlasMat('std')
      );
      labelBand.position.y = 0.085;
      group.add(labelBand);

      const capMat = this.getMat('whiteCap', () =>
        this.mat({ color: 0xffffff, roughness: 0.28 })
      );
      const cap = new THREE.Mesh(
        this.getGeo('juiceCapGeo', () => new THREE.CylinderGeometry(0.028, 0.028, 0.024, capSeg)),
        capMat
      );
      cap.position.y = 0.232;
      group.add(cap);
    } else if (productId === 'cereal') {
      const boxMat = this.getMat(`cerealBox:${productId}`, () =>
        this.mat({ color: def.accentColor, roughness: 0.65 })
      );
      const box = new THREE.Mesh(
        this.getGeo('cerealBoxGeo', () => new THREE.BoxGeometry(0.17, 0.26, 0.085)),
        boxMat
      );
      box.position.y = 0.13;
      group.add(box);

      const facesGeo = this.getAtlasUvGeo('cerealFacesMergedGeo', productId, () =>
        this.mergePartGeos([
          { geo: new THREE.PlaneGeometry(0.155, 0.24), pos: [0, 0.13, 0.044] },
          { geo: new THREE.PlaneGeometry(0.155, 0.24), pos: [0, 0.13, -0.044], rot: [0, Math.PI, 0] },
        ])
      );
      group.add(new THREE.Mesh(facesGeo, this.getLabelAtlasMat('std')));

      const topStrip = new THREE.Mesh(
        this.getGeo('cerealStripGeo', () => new THREE.BoxGeometry(0.172, 0.015, 0.087)),
        this.getMat(`top:${productId}`, () =>
          this.mat({ color: def.primaryColor, roughness: 0.5 })
        )
      );
      topStrip.position.y = 0.26;
      group.add(topStrip);
    } else if (
      productId === 'chips' ||
      productId === 'nuts' ||
      productId === 'rice' ||
      productId === 'sugar' ||
      productId === 'flour' ||
      productId === 'candy' ||
      productId === 'cassava_chips' ||
      productId === 'marshmallow' ||
      productId === 'granola' ||
      productId === 'matcha_powder'
    ) {
      const pouchGeo = this.getGeo('snackPouchMergedGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(0.16, 0.21, 0.056), pos: [0, 0.115, 0] },
          { geo: new THREE.BoxGeometry(0.164, 0.014, 0.018), pos: [0, 0.226, 0] },
          { geo: new THREE.BoxGeometry(0.164, 0.014, 0.018), pos: [0, 0.008, 0] },
        ])
      );
      const pouchMat = this.getMat(`top:${productId}`, () =>
        this.mat({ color: def.primaryColor, roughness: 0.42, metalness: 0.12 })
      );
      group.add(new THREE.Mesh(pouchGeo, pouchMat));

      const facesGeo = this.getAtlasUvGeo('snackPouchFacesGeo', productId, () =>
        this.mergePartGeos([
          { geo: new THREE.PlaneGeometry(0.138, 0.175), pos: [0, 0.115, 0.029] },
          { geo: new THREE.PlaneGeometry(0.138, 0.175), pos: [0, 0.115, -0.029], rot: [0, Math.PI, 0] },
        ])
      );
      group.add(new THREE.Mesh(facesGeo, this.getLabelAtlasMat('std')));
    } else if (productId === 'chocolate') {
      const foilGeo = this.getGeo('snackBarFoilGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(0.18, 0.10, 0.036), pos: [0, 0.055, 0] },
          { geo: new THREE.BoxGeometry(0.014, 0.095, 0.022), pos: [-0.094, 0.055, 0] },
          { geo: new THREE.BoxGeometry(0.014, 0.095, 0.022), pos: [0.094, 0.055, 0] },
        ])
      );
      const foilMat = this.getMat('snackSilverFoil', () =>
        this.mat({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 })
      );
      group.add(new THREE.Mesh(foilGeo, foilMat));

      const sleeve = new THREE.Mesh(
        this.getAtlasUvGeo('snackBarSleeveGeo', productId, () => new THREE.BoxGeometry(0.145, 0.104, 0.04)),
        this.getLabelAtlasMat('std')
      );
      sleeve.position.y = 0.055;
      group.add(sleeve);
    } else if (productId === 'biscuit' || productId === 'oats') {
      const tube = new THREE.Mesh(
        this.getAtlasUvGeo('snackTubeBodyGeo', productId, () => new THREE.CylinderGeometry(0.052, 0.052, 0.21, 12)),
        this.getLabelAtlasMat('std')
      );
      tube.position.y = 0.11;
      group.add(tube);

      const capsGeo = this.getGeo('snackTubeCapsGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.054, 0.054, 0.016, 12), pos: [0, 0.218, 0] },
          { geo: new THREE.CylinderGeometry(0.054, 0.054, 0.016, 12), pos: [0, 0.008, 0] },
        ])
      );
      group.add(
        new THREE.Mesh(
          capsGeo,
          this.getMat(`top:${productId}`, () => this.mat({ color: def.primaryColor, roughness: 0.45 }))
        )
      );
    } else if (
      productId === 'wafer' ||
      productId === 'crackers' ||
      productId === 'noodle_pack' ||
      productId === 'cheese' ||
      productId === 'butter' ||
      productId === 'pudding' ||
      productId === 'seaweed' ||
      productId === 'pasta' ||
      productId === 'donut_pack' ||
      productId === 'cornflakes' ||
      productId === 'pancake_mix'
    ) {
      const box = new THREE.Mesh(
        this.getGeo('snackBoxGeo', () => new THREE.BoxGeometry(0.16, 0.21, 0.072)),
        this.getMat(`top:${productId}`, () => this.mat({ color: def.primaryColor, roughness: 0.55 }))
      );
      box.position.y = 0.105;
      group.add(box);

      const facesGeo = this.getAtlasUvGeo('snackBoxFacesGeo', productId, () =>
        this.mergePartGeos([
          { geo: new THREE.PlaneGeometry(0.142, 0.185), pos: [0, 0.105, 0.037] },
          { geo: new THREE.PlaneGeometry(0.142, 0.185), pos: [0, 0.105, -0.037], rot: [0, Math.PI, 0] },
        ])
      );
      group.add(new THREE.Mesh(facesGeo, this.getLabelAtlasMat('std')));
    } else if (
      productId === 'noodle_cup' ||
      productId === 'popcorn' ||
      productId === 'yogurt' ||
      productId === 'chocolate_spread' ||
      productId === 'ice_cream' ||
      productId === 'peanut_butter' ||
      productId === 'strawberry_jam'
    ) {
      const cup = new THREE.Mesh(
        this.getAtlasUvGeo('snackCupBodyGeo', productId, () => new THREE.CylinderGeometry(0.072, 0.052, 0.145, 12)),
        this.getLabelAtlasMat('std')
      );
      cup.position.y = 0.073;
      group.add(cup);

      const lid = new THREE.Mesh(
        this.getGeo('snackCupLidGeo', () => new THREE.CylinderGeometry(0.075, 0.075, 0.016, 12)),
        this.getMat(`top:${productId}`, () => this.mat({ color: def.primaryColor, roughness: 0.4 }))
      );
      lid.position.y = 0.152;
      group.add(lid);
    } else if (
      productId === 'soda' ||
      productId === 'sardines' ||
      productId === 'condensed_milk' ||
      productId === 'tuna_can' ||
      productId === 'coconut_water' ||
      productId === 'sparkling_peach' ||
      productId === 'cola_zero' ||
      productId === 'iced_americano' ||
      productId === 'ginger_ale' ||
      productId === 'orange_soda' ||
      productId === 'grape_soda' ||
      productId === 'sparkling_water' ||
      productId === 'kombucha'
    ) {
      const can = new THREE.Mesh(
        this.getAtlasUvGeo('snackCanBodyGeo', productId, () => new THREE.CylinderGeometry(0.048, 0.048, 0.155, cylSeg)),
        this.getLabelAtlasMat('can')
      );
      can.position.y = 0.086;
      group.add(can);

      const rimsGeo = this.getGeo('snackCanRimsGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.044, 0.048, 0.014, cylSeg), pos: [0, 0.168, 0] },
          { geo: new THREE.CylinderGeometry(0.048, 0.044, 0.014, cylSeg), pos: [0, 0.008, 0] },
        ])
      );
      group.add(
        new THREE.Mesh(
          rimsGeo,
          this.getMat('snackSilverFoil', () =>
            this.mat({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 })
          )
        )
      );
    } else if (productId === 'apple') {
      const appleMat = this.getMat('fruitAppleMat', () =>
        this.mat({ color: 0xdc2626, roughness: 0.28, metalness: 0.04 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.45 })
      );

      const body = new THREE.Mesh(
        this.getGeo('appleBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 8, 6), pos: [0, 0.062, 0], scale: [1, 0.9, 1] }])
        ),
        appleMat
      );
      group.add(body);

      const top = new THREE.Mesh(
        this.getGeo('appleTopGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.028, 4), pos: [0, 0.128, 0] },
            { geo: new THREE.BoxGeometry(0.034, 0.007, 0.016), pos: [0.018, 0.134, 0], rot: [0, 0, 0.35] },
          ])
        ),
        leafMat
      );
      group.add(top);
    } else if (productId === 'orange') {
      const orangeMat = this.getMat('fruitOrangeMat', () =>
        this.mat({ color: 0xf97316, roughness: 0.42, metalness: 0.02 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.45 })
      );

      const body = new THREE.Mesh(
        this.getGeo('orangeBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 8, 6), pos: [0, 0.066, 0] }])
        ),
        orangeMat
      );
      group.add(body);

      const leaf = new THREE.Mesh(
        this.getGeo('orangeLeafGeo', () =>
          this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.036, 0.008, 0.018), pos: [0.018, 0.134, 0], rot: [0, 0, 0.25] }])
        ),
        leafMat
      );
      group.add(leaf);
    } else if (productId === 'banana') {
      const bananaMat = this.getMat('fruitBananaMat', () =>
        this.mat({ color: 0xfacc15, roughness: 0.45 })
      );
      const tipMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const fingersGeo = this.getGeo('bananaFingersMergedGeo', () =>
        this.mergePartGeos(
          [-0.026, 0, 0.026].map((bx, bi) => ({
            geo: new THREE.CylinderGeometry(0.021, 0.024, 0.14, 6),
            pos: [bx, 0.056 + (bi === 1 ? 0.008 : 0), 0] as [number, number, number],
            rot: [0.55, 0, (bi - 1) * 0.22] as [number, number, number],
          }))
        )
      );
      group.add(new THREE.Mesh(fingersGeo, bananaMat));
      const crown = new THREE.Mesh(
        this.getGeo('bananaCrownGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.016, 0.022, 0.028, 5), pos: [0, 0.105, -0.045], rot: [0.35, 0, 0] }])
        ),
        tipMat
      );
      group.add(crown);
    } else if (productId === 'watermelon') {
      const melonMat = this.getMat('fruitWatermelonMat', () =>
        this.mat({ color: 0x15803d, roughness: 0.38 })
      );
      const stripeMat = this.getMat('fruitMelonStripeMat', () =>
        this.mat({ color: 0x86efac, roughness: 0.45 })
      );

      const body = new THREE.Mesh(
        this.getGeo('melonBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.078, 8, 6), pos: [0, 0.072, 0], scale: [1.18, 0.92, 0.94] }])
        ),
        melonMat
      );
      group.add(body);

      const stripe = new THREE.Mesh(
        this.getGeo('melonStripeGeo', () =>
          this.mergePartGeos([{ geo: new THREE.TorusGeometry(0.073, 0.008, 4, 8), pos: [0, 0.072, 0], rot: [0, Math.PI / 2, 0] }])
        ),
        stripeMat
      );
      group.add(stripe);
    } else if (productId === 'grape') {
      const grapeMat = this.getMat('fruitGrapeMat', () =>
        this.mat({ color: 0x7e22ce, roughness: 0.28, metalness: 0.05 })
      );
      const stemMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const berryOffsets: [number, number, number][] = [
        [0, 0.032, 0],
        [-0.026, 0.066, 0.014],
        [0.026, 0.066, 0.014],
        [0, 0.066, -0.022],
        [-0.018, 0.102, 0],
        [0.018, 0.102, 0],
      ];
      const clusterGeo = this.getGeo('grapeClusterMergedGeo', () =>
        this.mergePartGeos(
          berryOffsets.map(([gx, gy, gz]) => ({
            geo: new THREE.SphereGeometry(0.028, 6, 5),
            pos: [gx, gy, gz] as [number, number, number],
          }))
        )
      );
      group.add(new THREE.Mesh(clusterGeo, grapeMat));
      const stem = new THREE.Mesh(
        this.getGeo('grapeStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0, 0.135, 0] }])
        ),
        stemMat
      );
      group.add(stem);
    } else if (productId === 'mango') {
      const mangoMat = this.getMat('fruitMangoMat', () =>
        this.mat({ color: 0xf59e0b, roughness: 0.35 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('mangoBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.068, 0], rot: [0, 0, -0.18], scale: [0.84, 1.18, 0.76] }])
        ),
        mangoMat
      );
      group.add(body);
      const stem = new THREE.Mesh(
        this.getGeo('mangoStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0.012, 0.136, 0], rot: [0, 0, -0.25] }])
        ),
        stemMat
      );
      group.add(stem);
    } else if (productId === 'strawberry') {
      const berryMat = this.getMat('fruitStrawberryMat', () =>
        this.mat({ color: 0xe11d48, roughness: 0.4 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const bodyGeo = this.getGeo('strawberryMergedGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.ConeGeometry(0.044, 0.088, 6), pos: [0, 0.046, 0], rot: [Math.PI, 0, 0] },
          { geo: new THREE.SphereGeometry(0.042, 6, 5), pos: [0, 0.082, 0], scale: [1, 0.65, 1] },
        ])
      );
      group.add(new THREE.Mesh(bodyGeo, berryMat));
      const calyx = new THREE.Mesh(
        this.getGeo('strawberryCalyxGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.042, 0.014, 0.014, 5), pos: [0, 0.108, 0] },
            { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.022, 4), pos: [0, 0.122, 0] },
          ])
        ),
        leafMat
      );
      group.add(calyx);
    } else if (productId === 'pineapple') {
      const pineMat = this.getMat('fruitPineappleMat', () =>
        this.mat({ color: 0xd97706, roughness: 0.62 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        this.getGeo('pineappleBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.048, 0.052, 0.118, 6), pos: [0, 0.062, 0] },
            { geo: new THREE.TorusGeometry(0.051, 0.006, 4, 6), pos: [0, 0.062, 0], rot: [Math.PI / 2, 0, 0] },
          ])
        ),
        pineMat
      );
      group.add(body);
      const crown = new THREE.Mesh(
        this.getGeo('pineappleCrownGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.ConeGeometry(0.024, 0.07, 4), pos: [0, 0.148, 0] },
            { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [-0.018, 0.14, 0], rot: [0, 0, 0.42] },
            { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [0.018, 0.14, 0], rot: [0, 0, -0.42] },
            { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [0, 0.14, 0.018], rot: [0.42, 0, 0] },
          ])
        ),
        leafMat
      );
      group.add(crown);
    } else if (productId === 'avocado') {
      const avoMat = this.getMat('fruitAvocadoMat', () =>
        this.mat({ color: 0x365314, roughness: 0.58 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('avocadoBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.048, 7, 5), pos: [0, 0.046, 0] },
            { geo: new THREE.CylinderGeometry(0.024, 0.044, 0.068, 6), pos: [0, 0.09, 0] },
          ])
        ),
        avoMat
      );
      group.add(body);
      const nub = new THREE.Mesh(
        this.getGeo('avocadoNubGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.008, 0.01, 0.014, 4), pos: [0, 0.128, 0] }])
        ),
        stemMat
      );
      group.add(nub);
    } else if (productId === 'papaya') {
      const papayaMat = this.getMat('fruitPapayaMat', () =>
        this.mat({ color: 0xea580c, roughness: 0.4 })
      );
      const neckMat = this.getMat('fruitPearMat', () =>
        this.mat({ color: 0x84cc16, roughness: 0.44 })
      );
      const body = new THREE.Mesh(
        this.getGeo('papayaBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.054, 7, 5), pos: [0, 0.08, 0], scale: [0.76, 1.44, 0.76] }])
        ),
        papayaMat
      );
      group.add(body);
      const neck = new THREE.Mesh(
        this.getGeo('papayaNeckGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.012, 0.024, 0.026, 5), pos: [0, 0.156, 0] }])
        ),
        neckMat
      );
      group.add(neck);
    } else if (productId === 'melon') {
      const melonMat = this.getMat('fruitHoneydewMat', () =>
        this.mat({ color: 0x65a30d, roughness: 0.48 })
      );
      const netMat = this.getMat('fruitMelonNetMat', () =>
        this.mat({ color: 0xecfccb, roughness: 0.6 })
      );
      const body = new THREE.Mesh(
        this.getGeo('honeydewBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.072, 8, 6), pos: [0, 0.07, 0] }])
        ),
        melonMat
      );
      group.add(body);
      const ribs = new THREE.Mesh(
        this.getGeo('honeydewRibsGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.TorusGeometry(0.071, 0.005, 4, 8), pos: [0, 0.07, 0] },
            { geo: new THREE.TorusGeometry(0.071, 0.005, 4, 8), pos: [0, 0.07, 0], rot: [0, Math.PI / 2, 0] },
          ])
        ),
        netMat
      );
      group.add(ribs);
    } else if (productId === 'dragonfruit') {
      const dragonMat = this.getMat('fruitDragonMat', () =>
        this.mat({ color: 0xdb2777, roughness: 0.36 })
      );
      const finMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        this.getGeo('dragonBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.07, 0], scale: [0.86, 1.18, 0.86] }])
        ),
        dragonMat
      );
      group.add(body);
      const fins = new THREE.Mesh(
        this.getGeo('dragonFinsGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0.044, 0.072, 0], rot: [0, 0, -0.85] },
            { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [-0.044, 0.072, 0], rot: [0, 0, 0.85] },
            { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0, 0.072, 0.044], rot: [0.85, 0, 0] },
            { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0, 0.072, -0.044], rot: [-0.85, 0, 0] },
            { geo: new THREE.ConeGeometry(0.016, 0.04, 3), pos: [0, 0.138, 0] },
          ])
        ),
        finMat
      );
      group.add(fins);
    } else if (productId === 'kiwi') {
      const kiwiMat = this.getMat('fruitKiwiMat', () =>
        this.mat({ color: 0x92400e, roughness: 0.78 })
      );
      const nubMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('kiwiBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.046, 6, 5), pos: [0, 0.052, 0], scale: [0.84, 1.12, 0.84] }])
        ),
        kiwiMat
      );
      group.add(body);
      const nub = new THREE.Mesh(
        this.getGeo('kiwiNubGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.008, 0.01, 0.014, 4), pos: [0, 0.104, 0] }])
        ),
        nubMat
      );
      group.add(nub);
    } else if (productId === 'pear') {
      const pearMat = this.getMat('fruitPearMat', () =>
        this.mat({ color: 0x84cc16, roughness: 0.44 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('pearBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.046, 7, 5), pos: [0, 0.046, 0] },
            { geo: new THREE.CylinderGeometry(0.02, 0.042, 0.068, 6), pos: [0, 0.088, 0] },
          ])
        ),
        pearMat
      );
      group.add(body);
      const stem = new THREE.Mesh(
        this.getGeo('pearStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0, 0.132, 0], rot: [0, 0, 0.18] }])
        ),
        stemMat
      );
      group.add(stem);
    } else if (productId === 'durian') {
      const durianMat = this.getMat('fruitDurianMat', () =>
        this.mat({ color: 0xa16207, roughness: 0.68 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const spikeParts: {
        geo: THREE.BufferGeometry;
        pos?: [number, number, number];
        rot?: [number, number, number];
        scale?: [number, number, number];
      }[] = [
        { geo: new THREE.SphereGeometry(0.07, 7, 5), pos: [0, 0.078, 0], scale: [0.92, 1.12, 0.92] },
      ];
      for (let si = 0; si < 6; si++) {
        const ang = (si / 6) * Math.PI * 2;
        spikeParts.push({
          geo: new THREE.ConeGeometry(0.015, 0.028, 3),
          pos: [Math.cos(ang) * 0.064, 0.078, Math.sin(ang) * 0.064],
          rot: [Math.sin(ang) * 1.4, 0, -Math.cos(ang) * 1.4],
        });
      }
      for (let si = 0; si < 2; si++) {
        const ang = (si / 2) * Math.PI * 2 + 0.5;
        spikeParts.push({
          geo: new THREE.ConeGeometry(0.014, 0.026, 3),
          pos: [Math.cos(ang) * 0.044, 0.128, Math.sin(ang) * 0.044],
          rot: [Math.sin(ang) * 0.75, 0, -Math.cos(ang) * 0.75],
        });
      }
      const bodyGeo = this.getGeo('durianBodyGeo', () => this.mergePartGeos(spikeParts));
      group.add(new THREE.Mesh(bodyGeo, durianMat));
      const stem = new THREE.Mesh(
        this.getGeo('durianStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.011, 0.014, 0.034, 4), pos: [0, 0.168, 0] }])
        ),
        stemMat
      );
      group.add(stem);
    } else if (productId === 'mangosteen') {
      const purpleMat = this.getMat('fruitMangosteenMat', () =>
        this.mat({ color: 0x581c87, roughness: 0.36 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        this.getGeo('mangosteenBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.052, 7, 5), pos: [0, 0.046, 0], scale: [1.04, 0.88, 1.04] }])
        ),
        purpleMat
      );
      group.add(body);
      const calyx = new THREE.Mesh(
        this.getGeo('mangosteenCalyxGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.034, 0.014, 0.014, 4), pos: [0, 0.092, 0], rot: [0, Math.PI / 4, 0] },
            { geo: new THREE.CylinderGeometry(0.006, 0.008, 0.022, 4), pos: [0, 0.106, 0] },
          ])
        ),
        leafMat
      );
      group.add(calyx);
    } else if (productId === 'rambutan') {
      const rambutanMat = this.getMat('fruitRambutanMat', () =>
        this.mat({ color: 0xdc2626, roughness: 0.48 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const bodyGeo = this.getGeo('rambutanBodyGeo', () => {
        const parts: { geo: THREE.BufferGeometry; pos?: [number, number, number]; rot?: [number, number, number] }[] = [
          { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [-0.028, 0.04, 0.008] },
          { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [0.028, 0.04, -0.008] },
        ];
        const centers: [number, number, number][] = [[-0.028, 0.04, 0.008], [0.028, 0.04, -0.008]];
        centers.forEach(([cx, cy, cz]) => {
          for (let i = 0; i < 4; i++) {
            const ang = (i / 4) * Math.PI * 2;
            parts.push({
              geo: new THREE.ConeGeometry(0.006, 0.018, 3),
              pos: [cx + Math.cos(ang) * 0.034, cy, cz + Math.sin(ang) * 0.034],
              rot: [Math.sin(ang) * 1.4, 0, -Math.cos(ang) * 1.4],
            });
          }
        });
        return this.mergePartGeos(parts);
      });
      group.add(new THREE.Mesh(bodyGeo, rambutanMat));
      const twig = new THREE.Mesh(
        this.getGeo('rambutanTwigGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.048, 4), pos: [-0.014, 0.082, 0.004], rot: [0, 0, -0.4] },
            { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.048, 4), pos: [0.014, 0.082, -0.004], rot: [0, 0, 0.4] },
          ])
        ),
        leafMat
      );
      group.add(twig);
    } else if (productId === 'salak') {
      const salakMat = this.getMat('fruitSalakMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.72 })
      );
      const bodyGeo = this.getGeo('salakBodyGeo', () =>
        this.mergePartGeos([
          { geo: new THREE.SphereGeometry(0.034, 6, 4), pos: [-0.024, 0.036, 0.01] },
          { geo: new THREE.ConeGeometry(0.032, 0.056, 5), pos: [-0.024, 0.068, 0.01] },
          { geo: new THREE.SphereGeometry(0.034, 6, 4), pos: [0.024, 0.036, -0.01] },
          { geo: new THREE.ConeGeometry(0.032, 0.056, 5), pos: [0.024, 0.068, -0.01] },
        ])
      );
      group.add(new THREE.Mesh(bodyGeo, salakMat));
    } else if (productId === 'guava') {
      const guavaMat = this.getMat('fruitGuavaMat', () =>
        this.mat({ color: 0x4ade80, roughness: 0.4 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        this.getGeo('guavaBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.056, 0], scale: [0.96, 1.06, 0.96] }])
        ),
        guavaMat
      );
      group.add(body);
      const leaf = new THREE.Mesh(
        this.getGeo('guavaLeafGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.024, 4), pos: [0, 0.118, 0] },
            { geo: new THREE.BoxGeometry(0.036, 0.005, 0.018), pos: [0.018, 0.122, 0], rot: [0, 0, 0.3] },
          ])
        ),
        leafMat
      );
      group.add(leaf);
    } else if (productId === 'lemon') {
      const lemonMat = this.getMat('fruitLemonMat', () =>
        this.mat({ color: 0xfacc15, roughness: 0.34 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const body = new THREE.Mesh(
        this.getGeo('lemonBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.044, 7, 5), pos: [0, 0.042, 0], scale: [1.28, 0.84, 0.84] },
            { geo: new THREE.ConeGeometry(0.016, 0.022, 5), pos: [0.056, 0.042, 0], rot: [0, 0, -Math.PI / 2] },
            { geo: new THREE.ConeGeometry(0.016, 0.022, 5), pos: [-0.056, 0.042, 0], rot: [0, 0, Math.PI / 2] },
          ])
        ),
        lemonMat
      );
      group.add(body);
      const leaf = new THREE.Mesh(
        this.getGeo('lemonLeafGeo', () =>
          this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.036, 0.005, 0.018), pos: [-0.044, 0.064, 0], rot: [0, 0, 0.45] }])
        ),
        leafMat
      );
      group.add(leaf);
    } else if (productId === 'blueberry') {
      const blueMat = this.getMat('fruitBlueberryMat', () =>
        this.mat({ color: 0x1d4ed8, roughness: 0.32 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const offsets: [number, number, number][] = [
        [-0.024, 0.026, 0.018],
        [0.024, 0.026, 0.018],
        [0, 0.026, -0.024],
        [-0.016, 0.06, 0],
        [0.016, 0.06, 0],
      ];
      const cluster = new THREE.Mesh(
        this.getGeo('blueberryClusterGeo', () =>
          this.mergePartGeos(
            offsets.map(([bx, by, bz]) => ({
              geo: new THREE.SphereGeometry(0.025, 6, 4),
              pos: [bx, by, bz] as [number, number, number],
            }))
          )
        ),
        blueMat
      );
      group.add(cluster);
      const leaf = new THREE.Mesh(
        this.getGeo('blueberryLeafGeo', () =>
          this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.042, 0.005, 0.02), pos: [0.014, 0.088, 0], rot: [0, 0, 0.35] }])
        ),
        leafMat
      );
      group.add(leaf);
    } else if (productId === 'cherry') {
      const cherryMat = this.getMat('fruitCherryMat', () =>
        this.mat({ color: 0xbe123c, roughness: 0.22, metalness: 0.08 })
      );
      const stemMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const berries = new THREE.Mesh(
        this.getGeo('cherryBerriesGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.03, 6, 5), pos: [-0.028, 0.03, 0] },
            { geo: new THREE.SphereGeometry(0.03, 6, 5), pos: [0.028, 0.03, 0.006] },
          ])
        ),
        cherryMat
      );
      group.add(berries);
      const stems = new THREE.Mesh(
        this.getGeo('cherryStemsGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.004, 0.004, 0.072, 4), pos: [-0.014, 0.078, 0], rot: [0, 0, -0.35] },
            { geo: new THREE.CylinderGeometry(0.004, 0.004, 0.072, 4), pos: [0.014, 0.078, 0.003], rot: [0, 0, 0.35] },
            { geo: new THREE.BoxGeometry(0.034, 0.005, 0.016), pos: [0.014, 0.114, 0], rot: [0, 0, 0.25] },
          ])
        ),
        stemMat
      );
      group.add(stems);
    } else if (productId === 'pomegranate') {
      const pomMat = this.getMat('fruitPomegranateMat', () =>
        this.mat({ color: 0x9f1239, roughness: 0.38 })
      );
      const crownMat = this.getMat('fruitPomCrownMat', () =>
        this.mat({ color: 0x881337, roughness: 0.55 })
      );
      const body = new THREE.Mesh(
        this.getGeo('pomegranateBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.06, 7, 5), pos: [0, 0.058, 0], scale: [1.02, 0.96, 1.02] }])
        ),
        pomMat
      );
      group.add(body);
      const crown = new THREE.Mesh(
        this.getGeo('pomegranateCrownGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.022, 0.014, 0.026, 5), pos: [0, 0.12, 0] }])
        ),
        crownMat
      );
      group.add(crown);
    } else if (productId === 'starfruit') {
      const starMat = this.getMat('fruitStarfruitMat', () =>
        this.mat({ color: 0xeab308, roughness: 0.34 })
      );
      const ridgeMat = this.getMat('fruitPearMat', () =>
        this.mat({ color: 0x84cc16, roughness: 0.44 })
      );
      const ribs = this.getGeo('starfruitBodyGeo', () =>
        this.mergePartGeos(
          [0, 1, 2].map((idx) => ({
            geo: new THREE.BoxGeometry(0.088, 0.115, 0.026),
            pos: [0, 0.064, 0] as [number, number, number],
            rot: [0, (idx * Math.PI) / 3, 0] as [number, number, number],
          }))
        )
      );
      group.add(new THREE.Mesh(ribs, starMat));
      const stem = new THREE.Mesh(
        this.getGeo('starfruitStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.005, 0.008, 0.024, 4), pos: [0, 0.13, 0] }])
        ),
        ridgeMat
      );
      group.add(stem);
    } else if (productId === 'coconut') {
      const cocoMat = this.getMat('fruitCoconutMat', () =>
        this.mat({ color: 0x15803d, roughness: 0.48 })
      );
      const huskMat = this.getMat('fruitCocoHuskMat', () =>
        this.mat({ color: 0xfef3c7, roughness: 0.65 })
      );
      const body = new THREE.Mesh(
        this.getGeo('coconutBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.07, 7, 5), pos: [0, 0.068, 0], scale: [0.94, 1.06, 0.94] }])
        ),
        cocoMat
      );
      group.add(body);
      const collar = new THREE.Mesh(
        this.getGeo('coconutCollarGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.036, 0.044, 0.02, 6), pos: [0, 0.136, 0] }])
        ),
        huskMat
      );
      group.add(collar);
    } else if (productId === 'lychee') {
      const lycheeMat = this.getMat('fruitLycheeMat', () =>
        this.mat({ color: 0xe11d48, roughness: 0.56 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const berries = new THREE.Mesh(
        this.getGeo('lycheeBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [-0.026, 0.032, 0.012] },
            { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0.026, 0.032, 0.012] },
            { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0, 0.032, -0.024] },
            { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0, 0.064, 0] },
          ])
        ),
        lycheeMat
      );
      group.add(berries);
      const twig = new THREE.Mesh(
        this.getGeo('lycheeTwigGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.032, 4), pos: [0, 0.098, 0] },
            { geo: new THREE.BoxGeometry(0.036, 0.005, 0.016), pos: [0.018, 0.108, 0], rot: [0, 0, 0.3] },
          ])
        ),
        leafMat
      );
      group.add(twig);
    } else if (productId === 'soursop') {
      const soursopMat = this.getMat('fruitSoursopMat', () =>
        this.mat({ color: 0x15803d, roughness: 0.58 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('soursopBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.068, 0], scale: [0.88, 1.18, 0.84] },
            { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0.048, 0.068, 0], rot: [0, 0, -1.4] },
            { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [-0.048, 0.068, 0], rot: [0, 0, 1.4] },
            { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0, 0.068, 0.046], rot: [1.4, 0, 0] },
            { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0, 0.068, -0.046], rot: [-1.4, 0, 0] },
          ])
        ),
        soursopMat
      );
      group.add(body);
      const stem = new THREE.Mesh(
        this.getGeo('soursopStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.026, 4), pos: [0, 0.142, 0] }])
        ),
        stemMat
      );
      group.add(stem);
    } else if (productId === 'longan') {
      const longanMat = this.getMat('fruitLonganMat', () =>
        this.mat({ color: 0xb45309, roughness: 0.65 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const berries = new THREE.Mesh(
        this.getGeo('longanBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [-0.024, 0.028, 0.016] },
            { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0.024, 0.028, 0.016] },
            { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0, 0.028, -0.024] },
            { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [-0.016, 0.062, 0] },
            { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0.016, 0.062, 0] },
          ])
        ),
        longanMat
      );
      group.add(berries);
      const twig = new THREE.Mesh(
        this.getGeo('longanTwigGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.036, 4), pos: [0, 0.094, 0] },
            { geo: new THREE.BoxGeometry(0.036, 0.005, 0.016), pos: [-0.016, 0.104, 0], rot: [0, 0, -0.35] },
          ])
        ),
        leafMat
      );
      group.add(twig);
    } else if (productId === 'passionfruit') {
      const passionMat = this.getMat('fruitPassionMat', () =>
        this.mat({ color: 0x6d28d9, roughness: 0.34 })
      );
      const leafMat = this.getMat('fruitLeafMat', () =>
        this.mat({ color: 0x16a34a, roughness: 0.5 })
      );
      const pair = new THREE.Mesh(
        this.getGeo('passionBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [-0.028, 0.04, 0.008], scale: [0.95, 1.12, 0.95] },
            { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [0.028, 0.04, -0.008], scale: [0.95, 1.12, 0.95] },
          ])
        ),
        passionMat
      );
      group.add(pair);
      const leaf = new THREE.Mesh(
        this.getGeo('passionLeafGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.03, 4), pos: [0, 0.088, 0] },
            { geo: new THREE.BoxGeometry(0.034, 0.005, 0.016), pos: [0.016, 0.098, 0], rot: [0, 0, 0.3] },
          ])
        ),
        leafMat
      );
      group.add(leaf);
    } else {
      // Jackfruit (Nangka Madu)
      const jackMat = this.getMat('fruitJackfruitMat', () =>
        this.mat({ color: 0x65a30d, roughness: 0.66 })
      );
      const stemMat = this.getMat('fruitStemMat', () =>
        this.mat({ color: 0x78350f, roughness: 0.85 })
      );
      const body = new THREE.Mesh(
        this.getGeo('jackfruitBodyGeo', () =>
          this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 7, 5), pos: [0, 0.082, 0], scale: [0.88, 1.24, 0.88] }])
        ),
        jackMat
      );
      group.add(body);
      const stem = new THREE.Mesh(
        this.getGeo('jackfruitStemGeo', () =>
          this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.009, 0.012, 0.032, 4), pos: [0, 0.172, 0] }])
        ),
        stemMat
      );
      group.add(stem);
    }

    group.scale.setScalar(scale);
    return group;
  }

  // Pre-transformed shared part templates for zero-overhead InstancedMesh rendering on shelves & crates
  public getProductPartTemplates(productId: ProductId): ProductPartTemplate[] {
    const cached = this.productPartTemplates[productId];
    if (cached) return cached;

    const def = PRODUCTS[productId];
    const parts: ProductPartTemplate[] = [];
    const cylSeg = this.fastShader ? 8 : 12;
    const capSeg = this.fastShader ? 6 : 10;
    const bottleColor = this.getBottleColor(productId);
    const labelUvRect = def.category === 'fruit' ? undefined : this.getProductLabelUvRect(productId);

    if (this.isCartonDrink(productId)) {
      parts.push(
        {
          key: 'inst:milk_body',
          geo: this.getGeo('instGeo:milk_body', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.13, 0.22, 0.13), pos: [0, 0.11, 0] }])
          ),
          mat: this.getMat('milkBody', () =>
            this.mat({ color: 0xf8fafc, roughness: 0.45, metalness: 0.05 })
          ),
        },
        {
          key: 'inst:milk_label_atlas',
          geo: this.getGeo('instGeo:milk_label', () =>
            this.mergePartGeos([{ geo: new THREE.PlaneGeometry(0.115, 0.18), pos: [0, 0.11, 0.066] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        },
        {
          key: 'inst:milk_gable_shared',
          geo: this.getGeo('instGeo:milk_gable', () =>
            this.mergePartGeos([{ geo: new THREE.ConeGeometry(0.09, 0.06, 4), pos: [0, 0.25, 0], rot: [0, Math.PI / 4, 0] }])
          ),
          mat: this.getMat('milkGableShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.5 })
          ),
          colorHex: this.parseHexColor(def.primaryColor),
        },
        {
          key: 'inst:milk_cap',
          geo: this.getGeo('instGeo:milk_cap', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.02, 0.02, 0.025, capSeg), pos: [0.02, 0.255, 0.025] }])
          ),
          mat: this.getMat('whiteCap', () =>
            this.mat({ color: 0xffffff, roughness: 0.28 })
          ),
        }
      );
    } else if (productId === 'bread') {
      parts.push(
        {
          key: 'inst:bread_loaf',
          geo: this.getGeo('instGeo:bread_loaf', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.22, 0.13, 0.13), pos: [0, 0.065, 0] }])
          ),
          mat: this.getMat('breadCrust', () =>
            this.mat({ color: 0xd97706, roughness: 0.85 })
          ),
        },
        {
          key: 'inst:bread_crown',
          geo: this.getGeo('instGeo:bread_crown', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.065, 0.065, 0.215, 10), pos: [0, 0.125, 0], rot: [0, 0, Math.PI / 2] }])
          ),
          mat: this.getMat('breadCrown', () =>
            this.mat({ color: 0xb45309, roughness: 0.8 })
          ),
        },
        {
          key: 'inst:bread_label_atlas',
          geo: this.getGeo('instGeo:bread_label', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.11, 0.145, 0.138), pos: [0, 0.08, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        }
      );
    } else if (productId === 'coffee') {
      parts.push(
        {
          key: 'inst:coffee_tin_atlas',
          geo: this.getGeo('instGeo:coffee_tin', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.068, 0.068, 0.21, 14), pos: [0, 0.105, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('coffee'),
          labelUvRect,
        },
        {
          key: 'inst:coffee_trim',
          geo: this.getGeo('instGeo:coffee_trim', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.072, 0.072, 0.03, 14), pos: [0, 0.22, 0] },
              { geo: new THREE.CylinderGeometry(0.07, 0.07, 0.015, 14), pos: [0, 0.008, 0] },
            ])
          ),
          mat: this.getMat('coffeeRim', () =>
            this.mat({ color: 0x27272a, roughness: 0.25, metalness: 0.8 })
          ),
        }
      );
    } else if (bottleColor !== null) {
      parts.push(
        {
          key: 'inst:bottle_body_shared',
          geo: this.getGeo('instGeo:juice_body', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.058, 0.06, 0.16, cylSeg), pos: [0, 0.08, 0] },
              { geo: new THREE.CylinderGeometry(0.025, 0.058, 0.06, cylSeg), pos: [0, 0.19, 0] },
            ])
          ),
          mat: this.getMat('bottleBodyShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.25, metalness: 0.05 })
          ),
          colorHex: bottleColor,
        },
        {
          key: 'inst:bottle_label_atlas',
          geo: this.getGeo('instGeo:juice_label', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.061, 0.061, 0.09, cylSeg), pos: [0, 0.085, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        },
        {
          key: 'inst:juice_cap',
          geo: this.getGeo('instGeo:juice_cap', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.028, 0.028, 0.024, capSeg), pos: [0, 0.232, 0] }])
          ),
          mat: this.getMat('whiteCap', () =>
            this.mat({ color: 0xffffff, roughness: 0.28 })
          ),
        }
      );
    } else if (productId === 'cereal') {
      parts.push(
        {
          key: 'inst:cereal_box',
          geo: this.getGeo('instGeo:cereal_box', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.17, 0.26, 0.085), pos: [0, 0.13, 0] }])
          ),
          mat: this.getMat(`cerealBox:${productId}`, () =>
            this.mat({ color: def.accentColor, roughness: 0.65 })
          ),
        },
        {
          key: 'inst:cereal_faces_atlas',
          geo: this.getGeo('instGeo:cereal_faces', () =>
            this.mergePartGeos([
              { geo: new THREE.PlaneGeometry(0.155, 0.24), pos: [0, 0.13, 0.044] },
              { geo: new THREE.PlaneGeometry(0.155, 0.24), pos: [0, 0.13, -0.044], rot: [0, Math.PI, 0] },
            ])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        },
        {
          key: 'inst:cereal_strip',
          geo: this.getGeo('instGeo:cereal_strip', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.172, 0.015, 0.087), pos: [0, 0.26, 0] }])
          ),
          mat: this.getMat(`top:${productId}`, () =>
            this.mat({ color: def.primaryColor, roughness: 0.5 })
          ),
        }
      );
    } else if (
      productId === 'chips' ||
      productId === 'nuts' ||
      productId === 'rice' ||
      productId === 'sugar' ||
      productId === 'flour' ||
      productId === 'candy' ||
      productId === 'cassava_chips' ||
      productId === 'marshmallow' ||
      productId === 'granola' ||
      productId === 'matcha_powder'
    ) {
      parts.push(
        {
          key: 'inst:snack_pouch_shared',
          geo: this.getGeo('snackPouchMergedGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.BoxGeometry(0.16, 0.21, 0.056), pos: [0, 0.115, 0] },
              { geo: new THREE.BoxGeometry(0.164, 0.014, 0.018), pos: [0, 0.226, 0] },
              { geo: new THREE.BoxGeometry(0.164, 0.014, 0.018), pos: [0, 0.008, 0] },
            ])
          ),
          mat: this.getMat('snackPouchShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.42, metalness: 0.12 })
          ),
          colorHex: this.parseHexColor(def.primaryColor),
        },
        {
          key: 'inst:snack_pouch_faces_atlas',
          geo: this.getGeo('instGeo:snack_pouch_faces', () =>
            this.mergePartGeos([
              { geo: new THREE.PlaneGeometry(0.138, 0.175), pos: [0, 0.115, 0.029] },
              { geo: new THREE.PlaneGeometry(0.138, 0.175), pos: [0, 0.115, -0.029], rot: [0, Math.PI, 0] },
            ])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        }
      );
    } else if (productId === 'chocolate') {
      parts.push(
        {
          key: 'inst:snack_bar_foil',
          geo: this.getGeo('snackBarFoilGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.BoxGeometry(0.18, 0.10, 0.036), pos: [0, 0.055, 0] },
              { geo: new THREE.BoxGeometry(0.014, 0.095, 0.022), pos: [-0.094, 0.055, 0] },
              { geo: new THREE.BoxGeometry(0.014, 0.095, 0.022), pos: [0.094, 0.055, 0] },
            ])
          ),
          mat: this.getMat('snackSilverFoil', () =>
            this.mat({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 })
          ),
        },
        {
          key: 'inst:snack_bar_sleeve_atlas',
          geo: this.getGeo('instGeo:snack_bar_sleeve', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.145, 0.104, 0.04), pos: [0, 0.055, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        }
      );
    } else if (productId === 'biscuit' || productId === 'oats') {
      parts.push(
        {
          key: 'inst:snack_tube_body_atlas',
          geo: this.getGeo('instGeo:snack_tube_body', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.052, 0.052, 0.21, cylSeg), pos: [0, 0.11, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        },
        {
          key: 'inst:snack_tube_caps_shared',
          geo: this.getGeo('snackTubeCapsGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.054, 0.054, 0.016, cylSeg), pos: [0, 0.218, 0] },
              { geo: new THREE.CylinderGeometry(0.054, 0.054, 0.016, cylSeg), pos: [0, 0.008, 0] },
            ])
          ),
          mat: this.getMat('snackTubeCapsShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.45 })
          ),
          colorHex: this.parseHexColor(def.primaryColor),
        }
      );
    } else if (
      productId === 'wafer' ||
      productId === 'crackers' ||
      productId === 'noodle_pack' ||
      productId === 'cheese' ||
      productId === 'butter' ||
      productId === 'pudding' ||
      productId === 'seaweed' ||
      productId === 'pasta' ||
      productId === 'donut_pack' ||
      productId === 'cornflakes' ||
      productId === 'pancake_mix'
    ) {
      parts.push(
        {
          key: 'inst:snack_box_shared',
          geo: this.getGeo('instGeo:snack_box', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.16, 0.21, 0.072), pos: [0, 0.105, 0] }])
          ),
          mat: this.getMat('snackBoxShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.55 })
          ),
          colorHex: this.parseHexColor(def.primaryColor),
        },
        {
          key: 'inst:snack_box_faces_atlas',
          geo: this.getGeo('instGeo:snack_box_faces', () =>
            this.mergePartGeos([
              { geo: new THREE.PlaneGeometry(0.142, 0.185), pos: [0, 0.105, 0.037] },
              { geo: new THREE.PlaneGeometry(0.142, 0.185), pos: [0, 0.105, -0.037], rot: [0, Math.PI, 0] },
            ])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        }
      );
    } else if (
      productId === 'noodle_cup' ||
      productId === 'popcorn' ||
      productId === 'yogurt' ||
      productId === 'chocolate_spread' ||
      productId === 'ice_cream' ||
      productId === 'peanut_butter' ||
      productId === 'strawberry_jam'
    ) {
      parts.push(
        {
          key: 'inst:snack_cup_body_atlas',
          geo: this.getGeo('instGeo:snack_cup_body', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.072, 0.052, 0.145, cylSeg), pos: [0, 0.073, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('std'),
          labelUvRect,
        },
        {
          key: 'inst:snack_cup_lid_shared',
          geo: this.getGeo('instGeo:snack_cup_lid', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.075, 0.075, 0.016, cylSeg), pos: [0, 0.152, 0] }])
          ),
          mat: this.getMat('snackCupLidShared', () =>
            this.mat({ color: 0xffffff, roughness: 0.4 })
          ),
          colorHex: this.parseHexColor(def.primaryColor),
        }
      );
    } else if (
      productId === 'soda' ||
      productId === 'sardines' ||
      productId === 'condensed_milk' ||
      productId === 'tuna_can' ||
      productId === 'coconut_water' ||
      productId === 'sparkling_peach' ||
      productId === 'cola_zero' ||
      productId === 'iced_americano' ||
      productId === 'ginger_ale' ||
      productId === 'orange_soda' ||
      productId === 'grape_soda' ||
      productId === 'sparkling_water' ||
      productId === 'kombucha'
    ) {
      parts.push(
        {
          key: 'inst:snack_can_body_atlas',
          geo: this.getGeo('instGeo:snack_can_body', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.048, 0.048, 0.155, cylSeg), pos: [0, 0.086, 0] }])
          ),
          mat: this.getInstancedLabelAtlasMat('can'),
          labelUvRect,
        },
        {
          key: 'inst:snack_can_rims',
          geo: this.getGeo('snackCanRimsGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.044, 0.048, 0.014, cylSeg), pos: [0, 0.168, 0] },
              { geo: new THREE.CylinderGeometry(0.048, 0.044, 0.014, cylSeg), pos: [0, 0.008, 0] },
            ])
          ),
          mat: this.getMat('snackSilverFoil', () =>
            this.mat({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.65 })
          ),
        }
      );
    } else if (productId === 'apple') {
      parts.push(
        {
          key: 'inst:apple_body',
          geo: this.getGeo('appleBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 8, 6), pos: [0, 0.062, 0], scale: [1, 0.9, 1] }])
          ),
          mat: this.getMat('fruitAppleMat', () =>
            this.mat({ color: 0xdc2626, roughness: 0.28, metalness: 0.04 })
          ),
        },
        {
          key: 'inst:apple_top',
          geo: this.getGeo('appleTopGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.028, 4), pos: [0, 0.128, 0] },
              { geo: new THREE.BoxGeometry(0.034, 0.007, 0.016), pos: [0.018, 0.134, 0], rot: [0, 0, 0.35] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.45 })
          ),
        }
      );
    } else if (productId === 'orange') {
      parts.push(
        {
          key: 'inst:orange_body',
          geo: this.getGeo('orangeBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 8, 6), pos: [0, 0.066, 0] }])
          ),
          mat: this.getMat('fruitOrangeMat', () =>
            this.mat({ color: 0xf97316, roughness: 0.42, metalness: 0.02 })
          ),
        },
        {
          key: 'inst:orange_leaf',
          geo: this.getGeo('orangeLeafGeo', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.036, 0.008, 0.018), pos: [0.018, 0.134, 0], rot: [0, 0, 0.25] }])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.45 })
          ),
        }
      );
    } else if (productId === 'banana') {
      parts.push(
        {
          key: 'inst:banana_fingers',
          geo: this.getGeo('bananaFingersMergedGeo', () =>
            this.mergePartGeos(
              [-0.026, 0, 0.026].map((bx, bi) => ({
                geo: new THREE.CylinderGeometry(0.021, 0.024, 0.14, 6),
                pos: [bx, 0.056 + (bi === 1 ? 0.008 : 0), 0] as [number, number, number],
                rot: [0.55, 0, (bi - 1) * 0.22] as [number, number, number],
              }))
            )
          ),
          mat: this.getMat('fruitBananaMat', () =>
            this.mat({ color: 0xfacc15, roughness: 0.45 })
          ),
        },
        {
          key: 'inst:banana_crown',
          geo: this.getGeo('bananaCrownGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.016, 0.022, 0.028, 5), pos: [0, 0.105, -0.045], rot: [0.35, 0, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'watermelon') {
      parts.push(
        {
          key: 'inst:melon_body',
          geo: this.getGeo('melonBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.078, 8, 6), pos: [0, 0.072, 0], scale: [1.18, 0.92, 0.94] }])
          ),
          mat: this.getMat('fruitWatermelonMat', () =>
            this.mat({ color: 0x15803d, roughness: 0.38 })
          ),
        },
        {
          key: 'inst:melon_stripe',
          geo: this.getGeo('melonStripeGeo', () =>
            this.mergePartGeos([{ geo: new THREE.TorusGeometry(0.073, 0.008, 4, 8), pos: [0, 0.072, 0], rot: [0, Math.PI / 2, 0] }])
          ),
          mat: this.getMat('fruitMelonStripeMat', () =>
            this.mat({ color: 0x86efac, roughness: 0.45 })
          ),
        }
      );
    } else if (productId === 'grape') {
      const berryOffsets: [number, number, number][] = [
        [0, 0.032, 0],
        [-0.026, 0.066, 0.014],
        [0.026, 0.066, 0.014],
        [0, 0.066, -0.022],
        [-0.018, 0.102, 0],
        [0.018, 0.102, 0],
      ];
      parts.push(
        {
          key: 'inst:grape_cluster',
          geo: this.getGeo('grapeClusterMergedGeo', () =>
            this.mergePartGeos(
              berryOffsets.map(([gx, gy, gz]) => ({
                geo: new THREE.SphereGeometry(0.028, 6, 5),
                pos: [gx, gy, gz] as [number, number, number],
              }))
            )
          ),
          mat: this.getMat('fruitGrapeMat', () =>
            this.mat({ color: 0x7e22ce, roughness: 0.28, metalness: 0.05 })
          ),
        },
        {
          key: 'inst:grape_stem',
          geo: this.getGeo('grapeStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0, 0.135, 0] }])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'mango') {
      parts.push(
        {
          key: 'inst:mango_body',
          geo: this.getGeo('mangoBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.068, 0], rot: [0, 0, -0.18], scale: [0.84, 1.18, 0.76] }])
          ),
          mat: this.getMat('fruitMangoMat', () =>
            this.mat({ color: 0xf59e0b, roughness: 0.35 })
          ),
        },
        {
          key: 'inst:mango_stem',
          geo: this.getGeo('mangoStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0.012, 0.136, 0], rot: [0, 0, -0.25] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'strawberry') {
      parts.push(
        {
          key: 'inst:strawberry_body',
          geo: this.getGeo('strawberryMergedGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.ConeGeometry(0.044, 0.088, 6), pos: [0, 0.046, 0], rot: [Math.PI, 0, 0] },
              { geo: new THREE.SphereGeometry(0.042, 6, 5), pos: [0, 0.082, 0], scale: [1, 0.65, 1] },
            ])
          ),
          mat: this.getMat('fruitStrawberryMat', () =>
            this.mat({ color: 0xe11d48, roughness: 0.4 })
          ),
        },
        {
          key: 'inst:strawberry_calyx',
          geo: this.getGeo('strawberryCalyxGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.042, 0.014, 0.014, 5), pos: [0, 0.108, 0] },
              { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.022, 4), pos: [0, 0.122, 0] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'pineapple') {
      parts.push(
        {
          key: 'inst:pineapple_body',
          geo: this.getGeo('pineappleBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.048, 0.052, 0.118, 6), pos: [0, 0.062, 0] },
              { geo: new THREE.TorusGeometry(0.051, 0.006, 4, 6), pos: [0, 0.062, 0], rot: [Math.PI / 2, 0, 0] },
            ])
          ),
          mat: this.getMat('fruitPineappleMat', () =>
            this.mat({ color: 0xd97706, roughness: 0.62 })
          ),
        },
        {
          key: 'inst:pineapple_crown',
          geo: this.getGeo('pineappleCrownGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.ConeGeometry(0.024, 0.07, 4), pos: [0, 0.148, 0] },
              { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [-0.018, 0.14, 0], rot: [0, 0, 0.42] },
              { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [0.018, 0.14, 0], rot: [0, 0, -0.42] },
              { geo: new THREE.ConeGeometry(0.02, 0.06, 4), pos: [0, 0.14, 0.018], rot: [0.42, 0, 0] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'avocado') {
      parts.push(
        {
          key: 'inst:avocado_body',
          geo: this.getGeo('avocadoBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.048, 7, 5), pos: [0, 0.046, 0] },
              { geo: new THREE.CylinderGeometry(0.024, 0.044, 0.068, 6), pos: [0, 0.09, 0] },
            ])
          ),
          mat: this.getMat('fruitAvocadoMat', () =>
            this.mat({ color: 0x365314, roughness: 0.58 })
          ),
        },
        {
          key: 'inst:avocado_nub',
          geo: this.getGeo('avocadoNubGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.008, 0.01, 0.014, 4), pos: [0, 0.128, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'papaya') {
      parts.push(
        {
          key: 'inst:papaya_body',
          geo: this.getGeo('papayaBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.054, 7, 5), pos: [0, 0.08, 0], scale: [0.76, 1.44, 0.76] }])
          ),
          mat: this.getMat('fruitPapayaMat', () =>
            this.mat({ color: 0xea580c, roughness: 0.4 })
          ),
        },
        {
          key: 'inst:papaya_neck',
          geo: this.getGeo('papayaNeckGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.012, 0.024, 0.026, 5), pos: [0, 0.156, 0] }])
          ),
          mat: this.getMat('fruitPearMat', () =>
            this.mat({ color: 0x84cc16, roughness: 0.44 })
          ),
        }
      );
    } else if (productId === 'melon') {
      parts.push(
        {
          key: 'inst:honeydew_body',
          geo: this.getGeo('honeydewBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.072, 8, 6), pos: [0, 0.07, 0] }])
          ),
          mat: this.getMat('fruitHoneydewMat', () =>
            this.mat({ color: 0x65a30d, roughness: 0.48 })
          ),
        },
        {
          key: 'inst:honeydew_ribs',
          geo: this.getGeo('honeydewRibsGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.TorusGeometry(0.071, 0.005, 4, 8), pos: [0, 0.07, 0] },
              { geo: new THREE.TorusGeometry(0.071, 0.005, 4, 8), pos: [0, 0.07, 0], rot: [0, Math.PI / 2, 0] },
            ])
          ),
          mat: this.getMat('fruitMelonNetMat', () =>
            this.mat({ color: 0xecfccb, roughness: 0.6 })
          ),
        }
      );
    } else if (productId === 'dragonfruit') {
      parts.push(
        {
          key: 'inst:dragon_body',
          geo: this.getGeo('dragonBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.07, 0], scale: [0.86, 1.18, 0.86] }])
          ),
          mat: this.getMat('fruitDragonMat', () =>
            this.mat({ color: 0xdb2777, roughness: 0.36 })
          ),
        },
        {
          key: 'inst:dragon_fins',
          geo: this.getGeo('dragonFinsGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0.044, 0.072, 0], rot: [0, 0, -0.85] },
              { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [-0.044, 0.072, 0], rot: [0, 0, 0.85] },
              { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0, 0.072, 0.044], rot: [0.85, 0, 0] },
              { geo: new THREE.ConeGeometry(0.014, 0.036, 3), pos: [0, 0.072, -0.044], rot: [-0.85, 0, 0] },
              { geo: new THREE.ConeGeometry(0.016, 0.04, 3), pos: [0, 0.138, 0] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'kiwi') {
      parts.push(
        {
          key: 'inst:kiwi_body',
          geo: this.getGeo('kiwiBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.046, 6, 5), pos: [0, 0.052, 0], scale: [0.84, 1.12, 0.84] }])
          ),
          mat: this.getMat('fruitKiwiMat', () =>
            this.mat({ color: 0x92400e, roughness: 0.78 })
          ),
        },
        {
          key: 'inst:kiwi_nub',
          geo: this.getGeo('kiwiNubGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.008, 0.01, 0.014, 4), pos: [0, 0.104, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'pear') {
      parts.push(
        {
          key: 'inst:pear_body',
          geo: this.getGeo('pearBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.046, 7, 5), pos: [0, 0.046, 0] },
              { geo: new THREE.CylinderGeometry(0.02, 0.042, 0.068, 6), pos: [0, 0.088, 0] },
            ])
          ),
          mat: this.getMat('fruitPearMat', () =>
            this.mat({ color: 0x84cc16, roughness: 0.44 })
          ),
        },
        {
          key: 'inst:pear_stem',
          geo: this.getGeo('pearStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.03, 4), pos: [0, 0.132, 0], rot: [0, 0, 0.18] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'durian') {
      const spikeParts: {
        geo: THREE.BufferGeometry;
        pos?: [number, number, number];
        rot?: [number, number, number];
        scale?: [number, number, number];
      }[] = [
        { geo: new THREE.SphereGeometry(0.07, 7, 5), pos: [0, 0.078, 0], scale: [0.92, 1.12, 0.92] },
      ];
      for (let si = 0; si < 6; si++) {
        const ang = (si / 6) * Math.PI * 2;
        spikeParts.push({
          geo: new THREE.ConeGeometry(0.015, 0.028, 3),
          pos: [Math.cos(ang) * 0.064, 0.078, Math.sin(ang) * 0.064],
          rot: [Math.sin(ang) * 1.4, 0, -Math.cos(ang) * 1.4],
        });
      }
      for (let si = 0; si < 2; si++) {
        const ang = (si / 2) * Math.PI * 2 + 0.5;
        spikeParts.push({
          geo: new THREE.ConeGeometry(0.014, 0.026, 3),
          pos: [Math.cos(ang) * 0.044, 0.128, Math.sin(ang) * 0.044],
          rot: [Math.sin(ang) * 0.75, 0, -Math.cos(ang) * 0.75],
        });
      }
      parts.push(
        {
          key: 'inst:durian_body',
          geo: this.getGeo('durianBodyGeo', () => this.mergePartGeos(spikeParts)),
          mat: this.getMat('fruitDurianMat', () =>
            this.mat({ color: 0xa16207, roughness: 0.68 })
          ),
        },
        {
          key: 'inst:durian_stem',
          geo: this.getGeo('durianStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.011, 0.014, 0.034, 4), pos: [0, 0.168, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'mangosteen') {
      parts.push(
        {
          key: 'inst:mangosteen_body',
          geo: this.getGeo('mangosteenBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.052, 7, 5), pos: [0, 0.046, 0], scale: [1.04, 0.88, 1.04] }])
          ),
          mat: this.getMat('fruitMangosteenMat', () =>
            this.mat({ color: 0x581c87, roughness: 0.36 })
          ),
        },
        {
          key: 'inst:mangosteen_calyx',
          geo: this.getGeo('mangosteenCalyxGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.034, 0.014, 0.014, 4), pos: [0, 0.092, 0], rot: [0, Math.PI / 4, 0] },
              { geo: new THREE.CylinderGeometry(0.006, 0.008, 0.022, 4), pos: [0, 0.106, 0] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'rambutan') {
      parts.push(
        {
          key: 'inst:rambutan_body',
          geo: this.getGeo('rambutanBodyGeo', () => {
            const rParts: { geo: THREE.BufferGeometry; pos?: [number, number, number]; rot?: [number, number, number] }[] = [
              { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [-0.028, 0.04, 0.008] },
              { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [0.028, 0.04, -0.008] },
            ];
            const centers: [number, number, number][] = [[-0.028, 0.04, 0.008], [0.028, 0.04, -0.008]];
            centers.forEach(([cx, cy, cz]) => {
              for (let i = 0; i < 4; i++) {
                const ang = (i / 4) * Math.PI * 2;
                rParts.push({
                  geo: new THREE.ConeGeometry(0.006, 0.018, 3),
                  pos: [cx + Math.cos(ang) * 0.034, cy, cz + Math.sin(ang) * 0.034],
                  rot: [Math.sin(ang) * 1.4, 0, -Math.cos(ang) * 1.4],
                });
              }
            });
            return this.mergePartGeos(rParts);
          }),
          mat: this.getMat('fruitRambutanMat', () =>
            this.mat({ color: 0xdc2626, roughness: 0.48 })
          ),
        },
        {
          key: 'inst:rambutan_twig',
          geo: this.getGeo('rambutanTwigGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.048, 4), pos: [-0.014, 0.082, 0.004], rot: [0, 0, -0.4] },
              { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.048, 4), pos: [0.014, 0.082, -0.004], rot: [0, 0, 0.4] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'salak') {
      parts.push({
        key: 'inst:salak_body',
        geo: this.getGeo('salakBodyGeo', () =>
          this.mergePartGeos([
            { geo: new THREE.SphereGeometry(0.034, 6, 4), pos: [-0.024, 0.036, 0.01] },
            { geo: new THREE.ConeGeometry(0.032, 0.056, 5), pos: [-0.024, 0.068, 0.01] },
            { geo: new THREE.SphereGeometry(0.034, 6, 4), pos: [0.024, 0.036, -0.01] },
            { geo: new THREE.ConeGeometry(0.032, 0.056, 5), pos: [0.024, 0.068, -0.01] },
          ])
        ),
        mat: this.getMat('fruitSalakMat', () =>
          this.mat({ color: 0x78350f, roughness: 0.72 })
        ),
      });
    } else if (productId === 'guava') {
      parts.push(
        {
          key: 'inst:guava_body',
          geo: this.getGeo('guavaBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.056, 0], scale: [0.96, 1.06, 0.96] }])
          ),
          mat: this.getMat('fruitGuavaMat', () =>
            this.mat({ color: 0x4ade80, roughness: 0.4 })
          ),
        },
        {
          key: 'inst:guava_leaf',
          geo: this.getGeo('guavaLeafGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.005, 0.007, 0.024, 4), pos: [0, 0.118, 0] },
              { geo: new THREE.BoxGeometry(0.036, 0.005, 0.018), pos: [0.018, 0.122, 0], rot: [0, 0, 0.3] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'lemon') {
      parts.push(
        {
          key: 'inst:lemon_body',
          geo: this.getGeo('lemonBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.044, 7, 5), pos: [0, 0.042, 0], scale: [1.28, 0.84, 0.84] },
              { geo: new THREE.ConeGeometry(0.016, 0.022, 5), pos: [0.056, 0.042, 0], rot: [0, 0, -Math.PI / 2] },
              { geo: new THREE.ConeGeometry(0.016, 0.022, 5), pos: [-0.056, 0.042, 0], rot: [0, 0, Math.PI / 2] },
            ])
          ),
          mat: this.getMat('fruitLemonMat', () =>
            this.mat({ color: 0xfacc15, roughness: 0.34 })
          ),
        },
        {
          key: 'inst:lemon_leaf',
          geo: this.getGeo('lemonLeafGeo', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.036, 0.005, 0.018), pos: [-0.044, 0.064, 0], rot: [0, 0, 0.45] }])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'blueberry') {
      const offsets: [number, number, number][] = [
        [-0.024, 0.026, 0.018],
        [0.024, 0.026, 0.018],
        [0, 0.026, -0.024],
        [-0.016, 0.06, 0],
        [0.016, 0.06, 0],
      ];
      parts.push(
        {
          key: 'inst:blueberry_cluster',
          geo: this.getGeo('blueberryClusterGeo', () =>
            this.mergePartGeos(
              offsets.map(([bx, by, bz]) => ({
                geo: new THREE.SphereGeometry(0.025, 6, 4),
                pos: [bx, by, bz] as [number, number, number],
              }))
            )
          ),
          mat: this.getMat('fruitBlueberryMat', () =>
            this.mat({ color: 0x1d4ed8, roughness: 0.32 })
          ),
        },
        {
          key: 'inst:blueberry_leaf',
          geo: this.getGeo('blueberryLeafGeo', () =>
            this.mergePartGeos([{ geo: new THREE.BoxGeometry(0.042, 0.005, 0.02), pos: [0.014, 0.088, 0], rot: [0, 0, 0.35] }])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'cherry') {
      parts.push(
        {
          key: 'inst:cherry_berries',
          geo: this.getGeo('cherryBerriesGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.03, 6, 5), pos: [-0.028, 0.03, 0] },
              { geo: new THREE.SphereGeometry(0.03, 6, 5), pos: [0.028, 0.03, 0.006] },
            ])
          ),
          mat: this.getMat('fruitCherryMat', () =>
            this.mat({ color: 0xbe123c, roughness: 0.22, metalness: 0.08 })
          ),
        },
        {
          key: 'inst:cherry_stems',
          geo: this.getGeo('cherryStemsGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.004, 0.004, 0.072, 4), pos: [-0.014, 0.078, 0], rot: [0, 0, -0.35] },
              { geo: new THREE.CylinderGeometry(0.004, 0.004, 0.072, 4), pos: [0.014, 0.078, 0.003], rot: [0, 0, 0.35] },
              { geo: new THREE.BoxGeometry(0.034, 0.005, 0.016), pos: [0.014, 0.114, 0], rot: [0, 0, 0.25] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'pomegranate') {
      parts.push(
        {
          key: 'inst:pomegranate_body',
          geo: this.getGeo('pomegranateBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.06, 7, 5), pos: [0, 0.058, 0], scale: [1.02, 0.96, 1.02] }])
          ),
          mat: this.getMat('fruitPomegranateMat', () =>
            this.mat({ color: 0x9f1239, roughness: 0.38 })
          ),
        },
        {
          key: 'inst:pomegranate_crown',
          geo: this.getGeo('pomegranateCrownGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.022, 0.014, 0.026, 5), pos: [0, 0.12, 0] }])
          ),
          mat: this.getMat('fruitPomCrownMat', () =>
            this.mat({ color: 0x881337, roughness: 0.55 })
          ),
        }
      );
    } else if (productId === 'starfruit') {
      parts.push(
        {
          key: 'inst:starfruit_body',
          geo: this.getGeo('starfruitBodyGeo', () =>
            this.mergePartGeos(
              [0, 1, 2].map((idx) => ({
                geo: new THREE.BoxGeometry(0.088, 0.115, 0.026),
                pos: [0, 0.064, 0] as [number, number, number],
                rot: [0, (idx * Math.PI) / 3, 0] as [number, number, number],
              }))
            )
          ),
          mat: this.getMat('fruitStarfruitMat', () =>
            this.mat({ color: 0xeab308, roughness: 0.34 })
          ),
        },
        {
          key: 'inst:starfruit_stem',
          geo: this.getGeo('starfruitStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.005, 0.008, 0.024, 4), pos: [0, 0.13, 0] }])
          ),
          mat: this.getMat('fruitPearMat', () =>
            this.mat({ color: 0x84cc16, roughness: 0.44 })
          ),
        }
      );
    } else if (productId === 'coconut') {
      parts.push(
        {
          key: 'inst:coconut_body',
          geo: this.getGeo('coconutBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.07, 7, 5), pos: [0, 0.068, 0], scale: [0.94, 1.06, 0.94] }])
          ),
          mat: this.getMat('fruitCoconutMat', () =>
            this.mat({ color: 0x15803d, roughness: 0.48 })
          ),
        },
        {
          key: 'inst:coconut_collar',
          geo: this.getGeo('coconutCollarGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.036, 0.044, 0.02, 6), pos: [0, 0.136, 0] }])
          ),
          mat: this.getMat('fruitCocoHuskMat', () =>
            this.mat({ color: 0xfef3c7, roughness: 0.65 })
          ),
        }
      );
    } else if (productId === 'lychee') {
      parts.push(
        {
          key: 'inst:lychee_body',
          geo: this.getGeo('lycheeBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [-0.026, 0.032, 0.012] },
              { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0.026, 0.032, 0.012] },
              { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0, 0.032, -0.024] },
              { geo: new THREE.SphereGeometry(0.028, 6, 5), pos: [0, 0.064, 0] },
            ])
          ),
          mat: this.getMat('fruitLycheeMat', () =>
            this.mat({ color: 0xe11d48, roughness: 0.56 })
          ),
        },
        {
          key: 'inst:lychee_twig',
          geo: this.getGeo('lycheeTwigGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.032, 4), pos: [0, 0.098, 0] },
              { geo: new THREE.BoxGeometry(0.036, 0.005, 0.016), pos: [0.018, 0.108, 0], rot: [0, 0, 0.3] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'soursop') {
      parts.push(
        {
          key: 'inst:soursop_body',
          geo: this.getGeo('soursopBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.056, 7, 5), pos: [0, 0.068, 0], scale: [0.88, 1.18, 0.84] },
              { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0.048, 0.068, 0], rot: [0, 0, -1.4] },
              { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [-0.048, 0.068, 0], rot: [0, 0, 1.4] },
              { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0, 0.068, 0.046], rot: [1.4, 0, 0] },
              { geo: new THREE.ConeGeometry(0.01, 0.016, 3), pos: [0, 0.068, -0.046], rot: [-1.4, 0, 0] },
            ])
          ),
          mat: this.getMat('fruitSoursopMat', () =>
            this.mat({ color: 0x15803d, roughness: 0.58 })
          ),
        },
        {
          key: 'inst:soursop_stem',
          geo: this.getGeo('soursopStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.006, 0.008, 0.026, 4), pos: [0, 0.142, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    } else if (productId === 'longan') {
      parts.push(
        {
          key: 'inst:longan_body',
          geo: this.getGeo('longanBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [-0.024, 0.028, 0.016] },
              { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0.024, 0.028, 0.016] },
              { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0, 0.028, -0.024] },
              { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [-0.016, 0.062, 0] },
              { geo: new THREE.SphereGeometry(0.025, 6, 4), pos: [0.016, 0.062, 0] },
            ])
          ),
          mat: this.getMat('fruitLonganMat', () =>
            this.mat({ color: 0xb45309, roughness: 0.65 })
          ),
        },
        {
          key: 'inst:longan_twig',
          geo: this.getGeo('longanTwigGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.036, 4), pos: [0, 0.094, 0] },
              { geo: new THREE.BoxGeometry(0.036, 0.005, 0.016), pos: [-0.016, 0.104, 0], rot: [0, 0, -0.35] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else if (productId === 'passionfruit') {
      parts.push(
        {
          key: 'inst:passion_body',
          geo: this.getGeo('passionBodyGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [-0.028, 0.04, 0.008], scale: [0.95, 1.12, 0.95] },
              { geo: new THREE.SphereGeometry(0.036, 6, 5), pos: [0.028, 0.04, -0.008], scale: [0.95, 1.12, 0.95] },
            ])
          ),
          mat: this.getMat('fruitPassionMat', () =>
            this.mat({ color: 0x6d28d9, roughness: 0.34 })
          ),
        },
        {
          key: 'inst:passion_leaf',
          geo: this.getGeo('passionLeafGeo', () =>
            this.mergePartGeos([
              { geo: new THREE.CylinderGeometry(0.004, 0.005, 0.03, 4), pos: [0, 0.088, 0] },
              { geo: new THREE.BoxGeometry(0.034, 0.005, 0.016), pos: [0.016, 0.098, 0], rot: [0, 0, 0.3] },
            ])
          ),
          mat: this.getMat('fruitLeafMat', () =>
            this.mat({ color: 0x16a34a, roughness: 0.5 })
          ),
        }
      );
    } else {
      parts.push(
        {
          key: 'inst:jackfruit_body',
          geo: this.getGeo('jackfruitBodyGeo', () =>
            this.mergePartGeos([{ geo: new THREE.SphereGeometry(0.068, 7, 5), pos: [0, 0.082, 0], scale: [0.88, 1.24, 0.88] }])
          ),
          mat: this.getMat('fruitJackfruitMat', () =>
            this.mat({ color: 0x65a30d, roughness: 0.66 })
          ),
        },
        {
          key: 'inst:jackfruit_stem',
          geo: this.getGeo('jackfruitStemGeo', () =>
            this.mergePartGeos([{ geo: new THREE.CylinderGeometry(0.009, 0.012, 0.032, 4), pos: [0, 0.172, 0] }])
          ),
          mat: this.getMat('fruitStemMat', () =>
            this.mat({ color: 0x78350f, roughness: 0.85 })
          ),
        }
      );
    }

    this.productPartTemplates[productId] = parts;
    return parts;
  }

  // Cardboard box holding wholesale stock (merged outer/inner geometries for low draw calls)
  public createCrateMesh(productId: ProductId, count: number, skipItems = false): THREE.Group {
    const group = new THREE.Group();
    const tex = this.getCardboardTex(productId);

    const cardboardMat = this.getMat(`cardboard:${productId}`, () =>
      this.mat({ map: tex, roughness: 0.85, metalness: 0.02 })
    );
    const innerMat = this.getMat('cardboardInner', () =>
      this.mat({ color: 0xa1764a, roughness: 0.9 })
    );

    const innerGeo = this.getGeo('crateInnerMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.56, 0.03, 0.44), pos: [0, 0.015, 0] },
        { geo: new THREE.BoxGeometry(0.54, 0.02, 0.14), pos: [0, 0.35, 0.26], rot: [0.55, 0, 0] },
        { geo: new THREE.BoxGeometry(0.54, 0.02, 0.14), pos: [0, 0.35, -0.26], rot: [-0.55, 0, 0] },
      ])
    );
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.receiveShadow = true;
    group.add(innerMesh);

    const outerGeo = this.getGeo('crateOuterMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.56, 0.34, 0.03), pos: [0, 0.17, 0.205] },
        { geo: new THREE.BoxGeometry(0.56, 0.34, 0.03), pos: [0, 0.17, -0.205] },
        { geo: new THREE.BoxGeometry(0.03, 0.34, 0.38), pos: [-0.265, 0.17, 0] },
        { geo: new THREE.BoxGeometry(0.03, 0.34, 0.38), pos: [0.265, 0.17, 0] },
      ])
    );
    const outerMesh = new THREE.Mesh(outerGeo, cardboardMat);
    group.add(outerMesh);

    if (!skipItems) {
      const itemsGroup = new THREE.Group();
      itemsGroup.name = 'crateItems';
      const maxDisplay = Math.min(count, 6);
      for (let i = 0; i < maxDisplay; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const prod = this.createProductMesh(productId, 0.8);
        prod.position.set((col - 1) * 0.15, 0.03, (row - 0.5) * 0.15);
        itemsGroup.add(prod);
      }
      group.add(itemsGroup);
    }

    group.add(this.createContactShadow(0.68, 0.56, 0.32));
    return group;
  }

  // Polished retail shelf gondola supporting Tier 1 (6 slots), Tier 2 (9 slots), Tier 3 (12 slots), 6 items per slot
  public createShelfUnit(
    shelfIndex: number,
    tier: ShelfTier = 1
  ): {
    group: THREE.Group;
    slots: ShelfSlotRef[];
    height: number;
    width: number;
    depth: number;
  } {
    const group = new THREE.Group();
    const width = 3.2;
    const depth = 0.72;
    const height = tier === 3 ? 2.46 : tier === 2 ? 2.12 : 2.05;

    const frameMat = this.getMat(tier === 3 ? 'shelfFrameJumbo' : 'shelfFrame', () =>
      this.mat({
        color: tier === 3 ? 0x1e293b : 0x334155,
        roughness: 0.36,
        metalness: 0.68,
      })
    );
    const boardMat = this.getMat(tier === 3 ? 'shelfBoardJumbo' : 'shelfBoard', () =>
      this.mat({
        color: tier === 3 ? 0xf5efe6 : 0xe6ded2,
        roughness: 0.55,
        metalness: 0.08,
      })
    );
    const backMat = this.getMat(
      tier === 1 ? 'shelfBack' : tier === 2 ? 'shelfBackPro' : 'shelfBackJumbo',
      () =>
        this.mat({
          color: tier === 1 ? 0x334155 : tier === 2 ? 0xe2e8f0 : 0xf1f5f9,
          roughness: 0.72,
        })
    );
    const accentColor =
      tier === 1 ? 0x15803d : tier === 2 ? 0x0f766e : 0xb45309;
    const accentTrimMat = this.getMat(`shelfAccent:t${tier}`, () =>
      this.mat({
        color: accentColor,
        roughness: 0.38,
        metalness: tier === 3 ? 0.35 : 0.18,
      })
    );

    // Tier board heights & active interactive tiers
    const boardHeights =
      tier === 1
        ? [0.22, 0.78, 1.36]
        : tier === 2
          ? [0.26, 0.84, 1.42]
          : [0.24, 0.74, 1.24, 1.74];

    // Merged side upright posts + plinth + front rail lips (all share frameMat)
    const frameMerged = new THREE.Mesh(
      this.getGeo(`shelfFrameMerged:t${tier}`, () =>
        this.mergePartGeos([
          ...[
            [-width / 2 + 0.04, -depth / 2 + 0.04],
            [width / 2 - 0.04, -depth / 2 + 0.04],
            [-width / 2 + 0.04, depth / 2 - 0.04],
            [width / 2 - 0.04, depth / 2 - 0.04],
          ].map(([px, pz]) => ({
            geo: new THREE.BoxGeometry(0.08, height, 0.08),
            pos: [px, height / 2, pz] as [number, number, number],
          })),
          { geo: new THREE.BoxGeometry(width, 0.18, depth), pos: [0, 0.09, 0] },
          ...boardHeights.map((by) => ({
            geo: new THREE.BoxGeometry(width - 0.06, 0.055, 0.02),
            pos: [0, by + 0.005, depth / 2 - 0.015] as [number, number, number],
          })),
        ])
      ),
      frameMat
    );
    frameMerged.castShadow = true;
    frameMerged.receiveShadow = true;
    group.add(frameMerged);

    // Back panel
    const backPanel = new THREE.Mesh(
      this.getGeo(`shelfBackGeo:t${tier}`, () => new THREE.BoxGeometry(width - 0.06, height - 0.1, 0.04)),
      backMat
    );
    backPanel.position.set(0, height / 2, -depth / 2 + 0.04);
    backPanel.castShadow = true;
    backPanel.receiveShadow = true;
    group.add(backPanel);

    const canopy = new THREE.Mesh(
      this.getGeo('shelfCanopyGeo', () => new THREE.BoxGeometry(width + 0.04, 0.14, depth + 0.02)),
      accentTrimMat
    );
    canopy.position.set(0, height - 0.05, 0);
    canopy.castShadow = true;
    group.add(canopy);

    // Brushed metal / gold fascia trim along front canopy edge for Pro & Jumbo
    if (tier >= 2) {
      const fasciaMat = this.getMat(tier === 3 ? 'shelfFasciaGold' : 'shelfFasciaChrome', () =>
        this.mat({
          color: tier === 3 ? 0xfbbf24 : 0xcbd5e1,
          roughness: 0.25,
          metalness: 0.8,
        })
      );
      const fascia = new THREE.Mesh(
        this.getGeo('shelfFasciaGeo', () => new THREE.BoxGeometry(width + 0.05, 0.032, 0.02)),
        fasciaMat
      );
      fascia.position.set(0, height - 0.11, depth / 2 + 0.012);
      group.add(fascia);
    }

    // Warm LED lighting strip under canopy (and mid-tier on Jumbo)
    if (tier === 3) {
      const ledStripMat = this.getMat('shelfLedWarm', () =>
        this.mat({
          color: 0xfffbeb,
          emissive: 0xfde68a,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      const ledMerged = new THREE.Mesh(
        this.getGeo('shelfLedMergedGeo', () =>
          this.mergePartGeos(
            [height - 0.13, 1.21].map((ly) => ({
              geo: new THREE.BoxGeometry(width - 0.18, 0.018, 0.05),
              pos: [0, ly, depth / 2 - 0.08] as [number, number, number],
            }))
          )
        ),
        ledStripMat
      );
      group.add(ledMerged);
    }

    const interactiveTierYs =
      tier === 1
        ? [0.78, 1.36]
        : boardHeights;

    const boardsMerged = new THREE.Mesh(
      this.getGeo(`shelfBoardsMerged:t${tier}`, () =>
        this.mergePartGeos(
          boardHeights.map((by) => ({
            geo: new THREE.BoxGeometry(width - 0.06, 0.05, depth - 0.04),
            pos: [0, by, 0.01] as [number, number, number],
          }))
        )
      ),
      boardMat
    );
    boardsMerged.castShadow = true;
    boardsMerged.receiveShadow = true;
    group.add(boardsMerged);

    if (tier >= 2) {
      const guardMat = this.getMat('shelfAcrylicGuard', () =>
        this.mat({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.34,
          roughness: 0.1,
          metalness: 0.1,
        })
      );
      const guardsMerged = new THREE.Mesh(
        this.getGeo(`shelfGuardsMerged:t${tier}`, () =>
          this.mergePartGeos(
            boardHeights.map((by) => ({
              geo: new THREE.BoxGeometry(width - 0.1, 0.032, 0.01),
              pos: [0, by + 0.042, depth / 2 - 0.03] as [number, number, number],
            }))
          )
        ),
        guardMat
      );
      group.add(guardsMerged);
    }

    // Slot columns & 6 item placement anchors per slot (3 cols x 2 depth rows)
    const colXs = [-0.98, 0, 0.98];
    const slots: ShelfSlotRef[] = [];
    const hitHeight = tier === 3 ? 0.42 : 0.48;
    const itemsPerSlot = SHELF_CATALOG[tier].itemsPerSlot;

    interactiveTierYs.forEach((tierY, tierIdx) => {
      colXs.forEach((colX, colIdx) => {
        const slotIndex = tierIdx * 3 + colIdx;
        const slotGroup = new THREE.Group();
        slotGroup.position.set(colX, tierY + 0.025, 0.04);
        group.add(slotGroup);

        // Invisible hit box for easy raycasting (shared geo & mat)
        const hitMesh = new THREE.Mesh(
          this.getGeo(`slotHitGeo:${hitHeight}`, () => new THREE.BoxGeometry(0.96, hitHeight + 0.04, 0.7)),
          this.getHiddenHitMat()
        );
        hitMesh.position.set(0, hitHeight / 2, 0.06);
        hitMesh.userData = {
          interactType: 'shelf_slot',
          shelfIndex,
          slotIndex,
        };
        slotGroup.add(hitMesh);

        // Shared atlas-backed price tag on front rail (1 draw-state across all shelves)
        const atlasCellIndex = this.getAtlasCellIndex(shelfIndex, slotIndex);
        this.updatePriceTagSlot(atlasCellIndex, null, 0, 0, itemsPerSlot);

        const priceTagMesh = new THREE.Mesh(
          this.getPriceTagGeo(atlasCellIndex),
          this.getPriceTagMat()
        );
        priceTagMesh.position.set(0, -0.02, depth / 2 - 0.032);
        priceTagMesh.userData = {
          interactType: 'price_tag',
          shelfIndex,
          slotIndex,
        };
        slotGroup.add(priceTagMesh);

        // 6 item placement anchors (3 columns x 2 rows per slot)
        const itemAnchors = [
          new THREE.Vector3(-0.27, 0, 0.13),
          new THREE.Vector3(0, 0, 0.13),
          new THREE.Vector3(0.27, 0, 0.13),
          new THREE.Vector3(-0.27, 0, -0.13),
          new THREE.Vector3(0, 0, -0.13),
          new THREE.Vector3(0.27, 0, -0.13),
        ];

        slots.push({
          shelfIndex,
          slotIndex,
          atlasCellIndex,
          category: 'general',
          productId: null,
          count: 0,
          maxCount: itemsPerSlot,
          group: slotGroup,
          hitMesh,
          priceTagMesh,
          itemAnchors,
          itemMeshes: [],
        });
      });
    });

    // Tier 1 keeps decorative storage crates on the bottom deck; Tier 2 & 3 use bottom deck as active display slots
    if (tier === 1) {
      const handleMat = this.getMat('shelfHandle', () =>
        this.mat({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 })
      );
      const binSlateMat = this.getMat(`shelfBin:${0x475569}`, () =>
        this.mat({ color: 0x475569, roughness: 0.65 })
      );
      const binGreenMat = this.getMat(`shelfBin:${0x15803d}`, () =>
        this.mat({ color: 0x15803d, roughness: 0.65 })
      );
      const slateBins = new THREE.Mesh(
        this.getGeo('shelfSlateBinsMerged', () =>
          this.mergePartGeos(
            [-0.98, 0.98].map((colX) => ({
              geo: new THREE.BoxGeometry(0.84, 0.26, 0.52),
              pos: [colX, 0.375, 0.02] as [number, number, number],
            }))
          )
        ),
        binSlateMat
      );
      slateBins.receiveShadow = true;
      group.add(slateBins);

      const midBin = new THREE.Mesh(
        this.getGeo('shelfBinGeo', () => new THREE.BoxGeometry(0.84, 0.26, 0.52)),
        binGreenMat
      );
      midBin.position.set(0, 0.375, 0.02);
      midBin.receiveShadow = true;
      group.add(midBin);

      const handlesMerged = new THREE.Mesh(
        this.getGeo('shelfHandlesMerged', () =>
          this.mergePartGeos(
            colXs.map((colX) => ({
              geo: new THREE.BoxGeometry(0.24, 0.04, 0.03),
              pos: [colX, 0.42, 0.285] as [number, number, number],
            }))
          )
        ),
        handleMat
      );
      group.add(handlesMerged);
    }

    // Side end-cap trim panels for polished retail look (merged)
    const endCapMat = this.getMat(`shelfEndCap:t${tier}`, () =>
      this.mat({
        color: tier === 3 ? 0x78350f : tier === 2 ? 0x0f172a : 0x1e293b,
        roughness: tier === 3 ? 0.55 : 0.45,
        metalness: tier === 3 ? 0.15 : 0.4,
      })
    );
    const endCapsMerged = new THREE.Mesh(
      this.getGeo(`shelfEndCapsMerged:t${tier}`, () =>
        this.mergePartGeos(
          [-width / 2 - 0.015, width / 2 + 0.015].map((ex) => ({
            geo: new THREE.BoxGeometry(0.03, height - 0.16, depth - 0.08),
            pos: [ex, height / 2, 0] as [number, number, number],
          }))
        )
      ),
      endCapMat
    );
    group.add(endCapsMerged);

    group.add(this.createContactShadow(width + 0.3, depth + 0.3, 0.28));
    return { group, slots, height, width, depth };
  }

  // Polished wooden fresh fruit rack: Tier 1 (3 slots), Tier 2 (4 slots), Tier 3 (5 slots), 6 fruits per slot
  public createFruitShelfUnit(
    shelfIndex: number,
    tier: ShelfTier = 1
  ): {
    group: THREE.Group;
    slots: ShelfSlotRef[];
    height: number;
    width: number;
    depth: number;
  } {
    const group = new THREE.Group();
    const def = FRUIT_SHELF_CATALOG[tier];
    const slotCount = def.slotCount; // 3, 4, or 5
    const itemsPerSlot = def.itemsPerSlot; // 6
    const width = tier === 1 ? 2.5 : tier === 2 ? 3.08 : 3.65;
    const depth = 0.82;
    const height = tier === 3 ? 2.28 : tier === 2 ? 2.18 : 2.12;

    const woodTex = this.getSharedTexture('woodGrain', () => createWoodGrainTexture(this.anisotropy));
    const awningTex = this.getSharedTexture('awning', () => createAwningTexture(this.anisotropy));

    const woodMat = this.getMat('fruitRackWood', () =>
      this.mat({ map: woodTex, roughness: 0.78 })
    );
    const darkWoodMat = this.getMat('fruitRackDarkWood', () =>
      this.mat({ color: 0x5c3a21, roughness: 0.82 })
    );
    const crateWoodMat = this.getMat('fruitRackCrateWood', () =>
      this.mat({ color: 0xc28e5c, roughness: 0.85 })
    );
    const accentColor =
      tier === 1 ? 0x15803d : tier === 2 ? 0x0f766e : 0xb45309;
    const accentTrimMat = this.getMat(`fruitAccent:t${tier}`, () =>
      this.mat({
        color: accentColor,
        roughness: 0.4,
        metalness: tier === 3 ? 0.3 : 0.15,
      })
    );

    // Base oak cabinet
    const base = new THREE.Mesh(
      this.getGeo(`fruitBaseGeo:t${tier}`, () => new THREE.BoxGeometry(width, 0.78, depth)),
      woodMat
    );
    base.position.y = 0.39;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Merged dark walnut plinth + slanted deck + rear canopy posts
    const fruitDarkMerged = new THREE.Mesh(
      this.getGeo(`fruitDarkMerged:t${tier}`, () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(width + 0.02, 0.1, depth + 0.02), pos: [0, 0.05, 0] },
          { geo: new THREE.BoxGeometry(width - 0.08, 0.06, depth - 0.06), pos: [0, 0.86, 0.02], rot: [0.22, 0, 0] },
          ...[-width / 2 + 0.08, width / 2 - 0.08].map((px) => ({
            geo: new THREE.BoxGeometry(0.08, height - 0.72, 0.08),
            pos: [px, 0.74 + (height - 0.72) / 2, -depth / 2 + 0.06] as [number, number, number],
          })),
        ])
      ),
      darkWoodMat
    );
    fruitDarkMerged.castShadow = true;
    fruitDarkMerged.receiveShadow = true;
    group.add(fruitDarkMerged);

    // Striped canopy awning + tier trim fascia
    const awning = new THREE.Mesh(
      this.getGeo(`fruitAwningGeo:t${tier}`, () => new THREE.BoxGeometry(width + 0.08, 0.06, 0.92)),
      this.getMat('fruitAwningMat', () =>
        this.mat({ map: awningTex, roughness: 0.65 })
      )
    );
    awning.position.set(0, height - 0.04, 0.02);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    group.add(awning);

    const valance = new THREE.Mesh(
      this.getGeo(`fruitValanceGeo:t${tier}`, () => new THREE.BoxGeometry(width + 0.1, 0.1, 0.04)),
      accentTrimMat
    );
    valance.position.set(0, height - 0.15, depth / 2 + 0.06);
    group.add(valance);

    if (tier >= 2) {
      const fasciaMat = this.getMat(tier === 3 ? 'shelfFasciaGold' : 'shelfFasciaChrome', () =>
        this.mat({
          color: tier === 3 ? 0xfbbf24 : 0xcbd5e1,
          roughness: 0.25,
          metalness: 0.8,
        })
      );
      const fascia = new THREE.Mesh(
        this.getGeo(`fruitFasciaGeo:t${tier}`, () => new THREE.BoxGeometry(width + 0.12, 0.028, 0.02)),
        fasciaMat
      );
      fascia.position.set(0, height - 0.19, depth / 2 + 0.075);
      group.add(fascia);
    }

    if (tier === 3) {
      const ledStripMat = this.getMat('shelfLedWarm', () =>
        this.mat({
          color: 0xfffbeb,
          emissive: 0xfde68a,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      const ledStrip = new THREE.Mesh(
        this.getGeo('fruitLedGeo', () => new THREE.BoxGeometry(width - 0.24, 0.018, 0.05)),
        ledStripMat
      );
      ledStrip.position.set(0, height - 0.18, 0.12);
      group.add(ledStrip);
    }

    // Slot bins along X: 3 slots (T1), 4 slots (T2), or 5 slots (T3) — each holding 6 fruits
    const colXs =
      slotCount === 3
        ? [-0.78, 0, 0.78]
        : slotCount === 4
          ? [-1.06, -0.355, 0.355, 1.06]
          : [-1.36, -0.68, 0, 0.68, 1.36];
    const binW = slotCount === 3 ? 0.7 : slotCount === 4 ? 0.64 : 0.61;
    const binD = 0.56;
    const slots: ShelfSlotRef[] = [];

    const crateWoodMergedGeo = this.getGeo(`fruitCrateWoodMerged:${binW}`, () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(binW, 0.03, binD), pos: [0, 0.015, 0] },
        { geo: new THREE.BoxGeometry(0.028, 0.11, binD - 0.04), pos: [-binW / 2 + 0.014, 0.06, 0] },
        { geo: new THREE.BoxGeometry(0.028, 0.11, binD - 0.04), pos: [binW / 2 - 0.014, 0.06, 0] },
      ])
    );
    const crateDarkMergedGeo = this.getGeo(`fruitCrateDarkMerged:${binW}`, () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(binW, 0.11, 0.028), pos: [0, 0.06, binD / 2 - 0.014] },
        { geo: new THREE.BoxGeometry(binW, 0.11, 0.028), pos: [0, 0.075, -binD / 2 + 0.014] },
      ])
    );

    colXs.forEach((colX, slotIndex) => {
      const slotGroup = new THREE.Group();
      slotGroup.position.set(colX, 0.88, 0.04);
      group.add(slotGroup);

      // Slanted open wooden fruit crate frame (2 merged draw calls per bin instead of 5)
      const crateTilt = new THREE.Group();
      crateTilt.rotation.x = 0.22;
      slotGroup.add(crateTilt);

      const binWood = new THREE.Mesh(crateWoodMergedGeo, crateWoodMat);
      binWood.receiveShadow = true;
      crateTilt.add(binWood);
      crateTilt.add(new THREE.Mesh(crateDarkMergedGeo, darkWoodMat));

      // Invisible raycast hit volume covering the crate & fruits
      const hitMesh = new THREE.Mesh(
        this.getGeo(`fruitHitGeo:${binW}`, () => new THREE.BoxGeometry(binW + 0.08, 0.54, 0.74)),
        this.getHiddenHitMat()
      );
      hitMesh.position.set(0, 0.24, 0.04);
      hitMesh.userData = {
        interactType: 'shelf_slot',
        shelfIndex,
        slotIndex,
      };
      slotGroup.add(hitMesh);

      // Shared atlas-backed price tag mounted clearly on the front edge below each bin
      const atlasCellIndex = this.getAtlasCellIndex(shelfIndex, slotIndex);
      this.updatePriceTagSlot(atlasCellIndex, null, 0, 0, itemsPerSlot);

      const priceTagMesh = new THREE.Mesh(
        this.getPriceTagGeo(atlasCellIndex),
        this.getPriceTagMat()
      );
      priceTagMesh.position.set(0, -0.07, depth / 2 - 0.025);
      priceTagMesh.userData = {
        interactType: 'price_tag',
        shelfIndex,
        slotIndex,
      };
      slotGroup.add(priceTagMesh);

      // 6 fruit placement anchors (3 cols x 2 rows) matching tilted crate slope
      const dx = slotCount === 5 ? 0.17 : 0.19;
      const itemAnchors = [
        new THREE.Vector3(-dx, 0.035 - 0.11 * 0.22, 0.11),
        new THREE.Vector3(0, 0.035 - 0.11 * 0.22, 0.11),
        new THREE.Vector3(dx, 0.035 - 0.11 * 0.22, 0.11),
        new THREE.Vector3(-dx, 0.035 + 0.11 * 0.22, -0.11),
        new THREE.Vector3(0, 0.035 + 0.11 * 0.22, -0.11),
        new THREE.Vector3(dx, 0.035 + 0.11 * 0.22, -0.11),
      ];

      slots.push({
        shelfIndex,
        slotIndex,
        atlasCellIndex,
        category: 'fruit',
        productId: null,
        count: 0,
        maxCount: itemsPerSlot,
        group: slotGroup,
        hitMesh,
        priceTagMesh,
        itemAnchors,
        itemMeshes: [],
      });
    });

    group.add(this.createContactShadow(width + 0.25, depth + 0.25, 0.28));
    return { group, slots, height, width, depth };
  }

  public createCheckoutCounter(counterIndex: 0 | 1 = 0): CheckoutRig {
    const group = new THREE.Group();
    const isSecond = counterIndex === 1;
    const s = isSecond ? -1 : 1;
    const scaleW = isSecond ? 0.86 : 1;
    const keyTag = isSecond ? ':c2' : '';

    const bodyMat = this.getMat(isSecond ? 'checkoutBody2' : 'checkoutBody', () =>
      this.mat({
        color: isSecond ? 0x164e63 : 0x1e3a2f,
        roughness: 0.55,
        metalness: 0.08,
      })
    );
    const trimMat = this.getMat(isSecond ? 'checkoutTrim2' : 'checkoutTrim', () =>
      this.mat({
        color: isSecond ? 0x0d9488 : 0x16a34a,
        roughness: 0.42,
        metalness: 0.15,
      })
    );
    const counterTopMat = this.getMat('checkoutTop', () =>
      this.mat({
        color: 0x475569,
        roughness: 0.4,
        metalness: 0.25,
      })
    );
    const darkMetalMat = this.getMat('darkMetal', () =>
      this.mat({
        color: 0x1e293b,
        roughness: 0.3,
        metalness: 0.75,
      })
    );

    // Main counter cabinet
    const base = new THREE.Mesh(
      this.getGeo(`checkoutBaseGeo${keyTag}`, () => new THREE.BoxGeometry(3.36 * scaleW, 0.86, 0.92)),
      bodyMat
    );
    base.position.set(0, 0.43, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Accent stripe along front
    const stripe = new THREE.Mesh(
      this.getGeo(`checkoutStripeGeo${keyTag}`, () => new THREE.BoxGeometry(3.38 * scaleW, 0.14, 0.94)),
      trimMat
    );
    stripe.position.set(0, 0.76, 0);
    group.add(stripe);

    // Stainless countertop
    const top = new THREE.Mesh(
      this.getGeo(`checkoutTopGeo${keyTag}`, () => new THREE.BoxGeometry(3.44 * scaleW, 0.05, 0.98)),
      counterTopMat
    );
    top.position.set(0, 0.885, 0);
    top.receiveShadow = true;
    group.add(top);

    // Conveyor belt strip (customer intake side)
    const conveyorTexture = createConveyorTexture(this.anisotropy);
    const belt = new THREE.Mesh(
      this.getGeo(`checkoutBeltGeo${keyTag}`, () => new THREE.BoxGeometry(1.45 * scaleW, 0.025, 0.56)),
      this.mat({
        map: conveyorTexture,
        roughness: 0.75,
      })
    );
    belt.position.set(-0.88 * scaleW * s, 0.92, 0);
    belt.receiveShadow = true;
    group.add(belt);

    // Scanner glass plate with subtle laser line
    const scanner = new THREE.Mesh(
      this.getGeo('checkoutScannerGeo', () => new THREE.BoxGeometry(0.28, 0.02, 0.34)),
      this.getMat('checkoutScannerMat', () =>
        this.mat({
          color: 0x0f172a,
          roughness: 0.15,
          metalness: 0.6,
          emissive: 0xef4444,
          emissiveIntensity: 0.25,
        })
      )
    );
    scanner.position.set(-0.02 * scaleW * s, 0.918, 0.04);
    group.add(scanner);

    // POS Monitor stand & screen placed along the far/customer edge
    const stand = new THREE.Mesh(
      this.getGeo('checkoutStandGeo', () => new THREE.CylinderGeometry(0.035, 0.05, 0.28, 10)),
      darkMetalMat
    );
    stand.position.set(0.72 * scaleW * s, 1.04, -0.28);
    group.add(stand);

    const monitorHousing = new THREE.Mesh(
      this.getGeo('checkoutMonitorGeo', () => new THREE.BoxGeometry(0.54, 0.36, 0.05)),
      darkMetalMat
    );
    monitorHousing.position.set(0.72 * scaleW * s, 1.24, -0.28);
    monitorHousing.rotation.y = -0.14 * s;
    group.add(monitorHousing);

    const posCanvas = document.createElement('canvas');
    posCanvas.width = 512;
    posCanvas.height = 256;
    drawPosScreenCanvas(posCanvas, {
      active: false,
      counterIndex,
      customerName: '',
      items: [],
      scannedTotal: 0,
      totalAmount: 0,
      allScanned: false,
      paymentMethod: 'cash',
      cashGiven: 0,
    });
    const posTexture = new THREE.CanvasTexture(posCanvas);
    posTexture.colorSpace = THREE.SRGBColorSpace;
    posTexture.anisotropy = 1;
    posTexture.generateMipmaps = false;
    posTexture.minFilter = THREE.LinearFilter;
    posTexture.magFilter = THREE.LinearFilter;

    const screenMesh = new THREE.Mesh(
      this.getGeo('checkoutPosScreenGeo', () => new THREE.PlaneGeometry(0.49, 0.31)),
      this.mat({
        map: posTexture,
        emissive: 0xffffff,
        emissiveMap: posTexture,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    screenMesh.position.set(0.716 * scaleW * s, 1.24, -0.252);
    screenMesh.rotation.y = -0.14 * s;
    group.add(screenMesh);

    // Cash Drawer (interactive!) positioned cleanly on cashier side (+Z)
    const cashDrawerMesh = new THREE.Mesh(
      this.getGeo(`cashDrawerGeo${keyTag}`, () => new THREE.BoxGeometry(0.5 * scaleW, 0.14, 0.42)),
      this.getMat('cashDrawerMat', () =>
        this.mat({
          color: 0x334155,
          roughness: 0.35,
          metalness: 0.65,
        })
      )
    );
    cashDrawerMesh.position.set(0.72 * scaleW * s, 0.98, 0.2);
    cashDrawerMesh.userData = { interactType: 'cash_drawer', counterIndex };
    group.add(cashDrawerMesh);

    // Accent cash icon plate on drawer front facing cashier
    const drawerFace = new THREE.Mesh(
      this.getGeo(`drawerFaceGeo${keyTag}`, () => new THREE.BoxGeometry(0.42 * scaleW, 0.08, 0.02)),
      trimMat
    );
    drawerFace.position.set(0, 0, 0.212);
    cashDrawerMesh.add(drawerFace);

    // EDC Card Terminal (interactive!)
    const cardTerminalMesh = new THREE.Mesh(
      this.getGeo('edcBodyGeo', () => new THREE.BoxGeometry(0.24, 0.16, 0.28)),
      this.getMat('edcBodyMat', () =>
        this.mat({
          color: 0x1e293b,
          roughness: 0.32,
          metalness: 0.45,
        })
      )
    );
    cardTerminalMesh.position.set((isSecond ? 1.32 : 1.34) * scaleW * s, 1.0, 0.2);
    cardTerminalMesh.rotation.x = 0.28;
    cardTerminalMesh.userData = { interactType: 'card_terminal', counterIndex };
    group.add(cardTerminalMesh);

    const edcScreen = new THREE.Mesh(
      this.getGeo('edcScreenGeo', () => new THREE.PlaneGeometry(0.16, 0.11)),
      this.getMat('edcScreenMat', () =>
        this.mat({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.7,
        })
      )
    );
    edcScreen.rotation.x = -Math.PI / 2;
    edcScreen.position.set(0, 0.082, -0.03);
    cardTerminalMesh.add(edcScreen);

    // QRIS acrylic tabletop stand
    const qrisTex = this.getSharedTexture('qrisStand', () => createQrisStandTexture(this.anisotropy));
    const qrisGroup = new THREE.Group();
    qrisGroup.position.set((isSecond ? 1.04 : 1.09) * scaleW * s, 0.91, 0.2);
    qrisGroup.rotation.y = 0.16 * s;
    const qrisBase = new THREE.Mesh(
      this.getGeo('qrisBaseGeo', () => new THREE.BoxGeometry(0.16, 0.02, 0.08)),
      this.getMat('qrisBaseMat', () => this.mat({ color: 0x1e293b, roughness: 0.3, metalness: 0.5 }))
    );
    qrisBase.position.y = 0.01;
    qrisGroup.add(qrisBase);
    const qrisCard = new THREE.Mesh(
      this.getGeo('qrisCardGeo', () => new THREE.BoxGeometry(0.14, 0.18, 0.014)),
      this.getMat('qrisCardMat', () => this.mat({ map: qrisTex, roughness: 0.3 }))
    );
    qrisCard.position.y = 0.105;
    qrisCard.rotation.x = -0.15;
    qrisGroup.add(qrisCard);

    const qrisStandMesh = new THREE.Mesh(
      this.getGeo('qrisHitGeo', () => new THREE.BoxGeometry(0.32, 0.34, 0.26)),
      this.getHiddenHitMat()
    );
    qrisStandMesh.position.y = 0.14;
    qrisStandMesh.userData = { interactType: 'qris_stand', counterIndex };
    qrisGroup.add(qrisStandMesh);
    group.add(qrisGroup);

    // Bagging rack & green shopping bags tucked at far customer edge
    const bagRack = new THREE.Mesh(
      this.getGeo('bagRackGeo', () => new THREE.BoxGeometry(0.28, 0.26, 0.22)),
      darkMetalMat
    );
    bagRack.position.set(1.44 * scaleW * s, 1.04, -0.26);
    group.add(bagRack);
    const bagFill = new THREE.Mesh(
      this.getGeo('bagFillGeo', () => new THREE.BoxGeometry(0.24, 0.24, 0.18)),
      this.getMat('bagFillMat', () => this.mat({ color: 0x16a34a, roughness: 0.6 }))
    );
    bagFill.position.set(1.44 * scaleW * s, 1.05, -0.26);
    group.add(bagFill);

    // Overhead Kasir sign
    const signKey = isSecond ? 'sign:kasir2' : 'sign:kasir1';
    const signLabel = isSecond ? 'KASIR 2' : 'KASIR 1';
    const signBg = isSecond ? '#0f766e' : '#15803d';
    const signTex = this.getSharedTexture(signKey, () =>
      createSignTexture(signLabel, 'Pindai & Pembayaran', signBg, '#ffffff', this.anisotropy)
    );
    const pole = new THREE.Mesh(
      this.getGeo('kasirPoleGeo', () => new THREE.CylinderGeometry(0.025, 0.025, 1.3, 8)),
      darkMetalMat
    );
    pole.position.set(-1.52 * scaleW * s, 1.55, -0.35);
    group.add(pole);

    const signBoard = new THREE.Mesh(
      this.getGeo('kasirSignGeo', () => new THREE.BoxGeometry(0.85, 0.28, 0.04)),
      this.getMat(signKey, () => this.mat({ map: signTex, roughness: 0.4 }))
    );
    signBoard.position.set(-1.52 * scaleW * s, 2.25, -0.35);
    group.add(signBoard);

    group.add(this.createContactShadow(3.6 * scaleW, 1.2, 0.3));

    const itemSpots = [
      new THREE.Vector3(-1.32 * scaleW * s, 0.935, -0.06),
      new THREE.Vector3(-0.88 * scaleW * s, 0.935, 0.05),
      new THREE.Vector3(-0.44 * scaleW * s, 0.935, -0.05),
    ];

    return {
      counterIndex,
      group,
      posCanvas,
      posTexture,
      cashDrawerMesh,
      cardTerminalMesh,
      qrisStandMesh,
      conveyorTexture,
      beltStartLocal: new THREE.Vector3(-1.36 * scaleW * s, 0.935, 0),
      beltEndLocal: new THREE.Vector3(-0.12 * scaleW * s, 0.935, 0),
      baggingBaseX: 0.34 * scaleW * s,
      baggingStepX: 0.14 * scaleW * s,
      itemSpots,
    };
  }

  public createComputerDesk(): { group: THREE.Group; monitorMesh: THREE.Mesh } {
    const group = new THREE.Group();

    const woodMat = this.getMat('deskWood', () =>
      this.mat({
        color: 0xd9b99b,
        roughness: 0.65,
      })
    );
    const legMat = this.getMat('deskMetal', () =>
      this.mat({
        color: 0x1e293b,
        roughness: 0.4,
        metalness: 0.7,
      })
    );

    // Desk top
    const desktop = new THREE.Mesh(
      this.getGeo('deskTopGeo', () => new THREE.BoxGeometry(1.5, 0.06, 0.8)),
      woodMat
    );
    desktop.position.y = 0.76;
    desktop.castShadow = true;
    desktop.receiveShadow = true;
    group.add(desktop);

    // 4 legs + monitor stand + mouse (merged into 1 mesh)
    const deskMetalMesh = new THREE.Mesh(
      this.getGeo('deskMetalMerged', () =>
        this.mergePartGeos([
          ...[
            [-0.68, -0.33],
            [0.68, -0.33],
            [-0.68, 0.33],
            [0.68, 0.33],
          ].map(([lx, lz]) => ({
            geo: new THREE.BoxGeometry(0.06, 0.74, 0.06),
            pos: [lx, 0.37, lz] as [number, number, number],
          })),
          { geo: new THREE.BoxGeometry(0.18, 0.18, 0.14), pos: [-0.08, 0.88, -0.12] },
          { geo: new THREE.BoxGeometry(0.07, 0.025, 0.11), pos: [0.24, 0.8, 0.14] },
        ])
      ),
      legMat
    );
    deskMetalMesh.castShadow = true;
    group.add(deskMetalMesh);

    // PC Tower
    const tower = new THREE.Mesh(
      this.getGeo('deskTowerGeo', () => new THREE.BoxGeometry(0.22, 0.44, 0.44)),
      this.getMat('deskTowerMat', () => this.mat({ color: 0x334155, roughness: 0.35, metalness: 0.5 }))
    );
    tower.position.set(0.55, 1.01, -0.05);
    group.add(tower);

    const monitorMesh = new THREE.Mesh(
      this.getGeo('deskMonitorGeo', () => new THREE.BoxGeometry(0.76, 0.48, 0.05)),
      legMat
    );
    monitorMesh.position.set(-0.08, 1.15, -0.12);
    monitorMesh.userData = { interactType: 'computer' };
    group.add(monitorMesh);

    const screenTex = this.getSharedTexture('computerScreen', () =>
      createComputerScreenTexture(this.anisotropy)
    );
    const screen = new THREE.Mesh(
      this.getGeo('deskScreenGeo', () => new THREE.PlaneGeometry(0.7, 0.42)),
      this.getMat('deskScreenMat', () =>
        this.mat({
          map: screenTex,
          emissive: 0xffffff,
          emissiveMap: screenTex,
          emissiveIntensity: 0.45,
          roughness: 0.2,
        })
      )
    );
    screen.position.set(0, 0, 0.027);
    screen.userData = { interactType: 'computer' };
    monitorMesh.add(screen);

    // Keyboard
    const keyboard = new THREE.Mesh(
      this.getGeo('deskKeyboardGeo', () => new THREE.BoxGeometry(0.42, 0.02, 0.14)),
      legMat
    );
    keyboard.position.set(-0.08, 0.8, 0.14);
    keyboard.userData = { interactType: 'computer' };
    group.add(keyboard);

    // Sign above computer desk
    const signTex = this.getSharedTexture('sign:komputer', () =>
      createSignTexture('KOMPUTER STOK', 'Pesan Barang Grosir', '#1d4ed8', '#ffffff', this.anisotropy)
    );
    const sign = new THREE.Mesh(
      this.getGeo('deskSignGeo', () => new THREE.BoxGeometry(1.1, 0.34, 0.04)),
      this.getMat('sign:komputer', () => this.mat({ map: signTex, roughness: 0.4 }))
    );
    sign.position.set(0, 1.85, -0.36);
    group.add(sign);

    group.add(this.createContactShadow(1.7, 1.0, 0.25));
    return { group, monitorMesh };
  }

  public applyCustomerAppearance(
    parts: CustomerMeshParts,
    shirtColor: number,
    hairColor: number
  ) {
    const shirtMat = this.getMat(`custShirt:${shirtColor}`, () =>
      this.mat({ color: shirtColor, roughness: 0.7 })
    );
    const hairMat = this.getMat(`custHair:${hairColor}`, () =>
      this.mat({ color: hairColor, roughness: 0.85 })
    );
    for (let i = 0; i < parts.shirtMeshes.length; i++) {
      parts.shirtMeshes[i].material = shirtMat;
    }
    parts.hairMesh.material = hairMat;
  }

  // Composite 8-part low-poly articulated customer NPC (bottom-center pivot y=0, shared geos & mats)
  public createCustomerModel(shirtColor: number, hairColor: number): CustomerMeshParts {
    const group = new THREE.Group();

    const skinMat = this.getMat('custSkin', () =>
      this.mat({ color: 0xf1c27d, roughness: 0.65 })
    );
    const shirtMat = this.getMat(`custShirt:${shirtColor}`, () =>
      this.mat({ color: shirtColor, roughness: 0.7 })
    );
    const pantsMat = this.getMat('custPants', () =>
      this.mat({ color: 0x334155, roughness: 0.8 })
    );
    const hairMat = this.getMat(`custHair:${hairColor}`, () =>
      this.mat({ color: hairColor, roughness: 0.85 })
    );
    const shoeMat = this.getMat('custShoe', () =>
      this.mat({ color: 0x18181b, roughness: 0.6 })
    );

    const legGeo = this.getGeo('custLegGeo', () => new THREE.BoxGeometry(0.16, 0.64, 0.16));
    const shoeGeo = this.getGeo('custShoeGeo', () => new THREE.BoxGeometry(0.17, 0.1, 0.23));

    // Legs (pivoted at hip y=0.72)
    const makeLeg = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.32;
      legMesh.updateMatrix();
      legMesh.matrixAutoUpdate = false;
      pivot.add(legMesh);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.67, 0.03);
      shoe.updateMatrix();
      shoe.matrixAutoUpdate = false;
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);
    group.add(leftLeg, rightLeg);

    // Torso
    const torso = new THREE.Mesh(
      this.getGeo('custTorsoGeo', () => new THREE.BoxGeometry(0.42, 0.56, 0.24)),
      shirtMat
    );
    torso.position.y = 1.0;
    torso.castShadow = true;
    torso.updateMatrix();
    torso.matrixAutoUpdate = false;
    group.add(torso);

    // Arms (pivoted at shoulder y=1.22)
    const sleeveGeo = this.getGeo('custSleeveGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.14));
    const forearmGeo = this.getGeo('custForearmGeo', () => new THREE.BoxGeometry(0.11, 0.28, 0.11));
    const shirtMeshes: THREE.Mesh[] = [torso];
    const makeArm = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 1.22, 0);
      const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
      sleeve.position.y = -0.11;
      sleeve.updateMatrix();
      sleeve.matrixAutoUpdate = false;
      pivot.add(sleeve);
      shirtMeshes.push(sleeve);

      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      forearm.position.y = -0.34;
      forearm.updateMatrix();
      forearm.matrixAutoUpdate = false;
      pivot.add(forearm);
      return pivot;
    };

    const leftArm = makeArm(-0.29);
    const rightArm = makeArm(0.29);
    group.add(leftArm, rightArm);

    // Head + Hair
    const head = new THREE.Mesh(
      this.getGeo('custHeadGeo', () => new THREE.BoxGeometry(0.28, 0.28, 0.28)),
      skinMat
    );
    head.position.y = 1.44;
    head.updateMatrix();
    head.matrixAutoUpdate = false;
    group.add(head);

    const hair = new THREE.Mesh(
      this.getGeo('custHairGeo', () => new THREE.BoxGeometry(0.3, 0.11, 0.3)),
      hairMat
    );
    hair.position.set(0, 1.56, -0.01);
    hair.updateMatrix();
    hair.matrixAutoUpdate = false;
    group.add(hair);

    // Eyes (merged into 1 mesh)
    const eyesGeo = this.getGeo('custEyesMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [-0.06, 1.46, 0.14] },
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [0.06, 1.46, 0.14] },
      ])
    );
    const eyesMesh = new THREE.Mesh(eyesGeo, shoeMat);
    eyesMesh.matrixAutoUpdate = false;
    group.add(eyesMesh);

    // Shopping basket carried in front/right hand
    const basketGroup = new THREE.Group();
    basketGroup.position.set(0, 0.78, 0.34);
    basketGroup.updateMatrix();
    basketGroup.matrixAutoUpdate = false;
    const basketBody = new THREE.Mesh(
      this.getGeo('custBasketGeo', () => new THREE.BoxGeometry(0.34, 0.2, 0.26)),
      this.getMat('custBasketMat', () =>
        this.mat({ color: 0xea580c, roughness: 0.45 })
      )
    );
    basketBody.matrixAutoUpdate = false;
    basketGroup.add(basketBody);

    const basketItemsGroup = new THREE.Group();
    basketItemsGroup.position.y = 0.04;
    basketItemsGroup.updateMatrix();
    basketItemsGroup.matrixAutoUpdate = false;
    basketGroup.add(basketItemsGroup);
    group.add(basketGroup);

    // Floating status badge above head (subtle indicator when waiting)
    const statusMesh = new THREE.Mesh(
      this.getGeo('custStatusGeo', () => new THREE.OctahedronGeometry(0.08, 0)),
      this.getMat('custStatusMat', () =>
        this.mat({
          color: 0x22c55e,
          emissive: 0x16a34a,
          emissiveIntensity: 0.4,
        })
      )
    );
    statusMesh.position.y = 1.9;
    statusMesh.visible = false;
    group.add(statusMesh);

    // Overhead patience progress bar (shown while waiting in queue or at register)
    const patienceGroup = new THREE.Group();
    patienceGroup.position.set(0, 1.74, 0);
    patienceGroup.visible = false;

    const patienceBg = new THREE.Mesh(
      this.getGeo('custPatienceBgGeo', () => new THREE.PlaneGeometry(0.58, 0.085)),
      this.getMat('custPatienceBgMat', () =>
        new THREE.MeshBasicMaterial({ color: 0x1c1917, transparent: true, opacity: 0.82 })
      )
    );
    patienceBg.matrixAutoUpdate = false;
    patienceGroup.add(patienceBg);

    const patienceFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const patienceFillMesh = new THREE.Mesh(
      this.getGeo('custPatienceFillGeo', () => new THREE.PlaneGeometry(0.54, 0.052)),
      patienceFillMat
    );
    patienceFillMesh.position.z = 0.004;
    patienceGroup.add(patienceFillMesh);
    group.add(patienceGroup);

    // Floating reaction speech bubble sprite above head (POT dimensions, no mipmaps)
    const reactionCanvas = document.createElement('canvas');
    reactionCanvas.width = 256;
    reactionCanvas.height = 64;
    const reactionTexture = new THREE.CanvasTexture(reactionCanvas);
    reactionTexture.colorSpace = THREE.SRGBColorSpace;
    reactionTexture.generateMipmaps = false;
    reactionTexture.minFilter = THREE.LinearFilter;
    reactionTexture.magFilter = THREE.LinearFilter;
    const reactionMat = new THREE.SpriteMaterial({
      map: reactionTexture,
      transparent: true,
      depthWrite: false,
      opacity: 1,
    });
    const reactionSprite = new THREE.Sprite(reactionMat);
    reactionSprite.position.set(0, 2.08, 0);
    reactionSprite.scale.set(1.22, 0.36, 1);
    reactionSprite.visible = false;
    group.add(reactionSprite);

    const custShadow = this.createContactShadow(0.65, 0.65, 0.35);
    custShadow.updateMatrix();
    custShadow.matrixAutoUpdate = false;
    group.add(custShadow);

    return {
      group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      shirtMeshes,
      hairMesh: hair,
      basketGroup,
      basketItemsGroup,
      statusMesh,
      patienceGroup,
      patienceFillMesh,
      patienceFillMat,
      reactionSprite,
      reactionCanvas,
      reactionTexture,
    };
  }

  public createRemotePlayerModel(playerName: string, shirtColorHex: string): RemotePlayerMeshParts {
    const group = new THREE.Group();
    const skinMat = this.getMat('custSkin', () =>
      this.mat({ color: 0xf1c27d, roughness: 0.65 })
    );
    const shirtMat = this.getMat(`remoteShirt:${shirtColorHex}`, () =>
      this.mat({ color: new THREE.Color(shirtColorHex), roughness: 0.65 })
    );
    const apronMat = this.getMat('coopApronMat', () =>
      this.mat({ color: 0x15803d, roughness: 0.7 })
    );
    const pantsMat = this.getMat('custPants', () =>
      this.mat({ color: 0x334155, roughness: 0.8 })
    );
    const shoeMat = this.getMat('custShoe', () =>
      this.mat({ color: 0x18181b, roughness: 0.6 })
    );

    const legGeo = this.getGeo('custLegGeo', () => new THREE.BoxGeometry(0.16, 0.64, 0.16));
    const shoeGeo = this.getGeo('custShoeGeo', () => new THREE.BoxGeometry(0.17, 0.1, 0.23));
    const makeLeg = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.32;
      legMesh.updateMatrix();
      legMesh.matrixAutoUpdate = false;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.67, 0.03);
      shoe.updateMatrix();
      shoe.matrixAutoUpdate = false;
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);
    group.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(
      this.getGeo('custTorsoGeo', () => new THREE.BoxGeometry(0.42, 0.56, 0.24)),
      shirtMat
    );
    torso.position.y = 1.0;
    torso.castShadow = true;
    torso.updateMatrix();
    torso.matrixAutoUpdate = false;
    group.add(torso);

    // Store staff apron on front of torso
    const apron = new THREE.Mesh(
      this.getGeo('coopApronGeo', () => new THREE.BoxGeometry(0.36, 0.44, 0.03)),
      apronMat
    );
    apron.position.set(0, 0.94, 0.125);
    apron.updateMatrix();
    apron.matrixAutoUpdate = false;
    group.add(apron);

    const sleeveGeo = this.getGeo('custSleeveGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.14));
    const forearmGeo = this.getGeo('custForearmGeo', () => new THREE.BoxGeometry(0.11, 0.28, 0.11));
    const makeArm = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 1.22, 0);
      const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
      sleeve.position.y = -0.11;
      sleeve.updateMatrix();
      sleeve.matrixAutoUpdate = false;
      pivot.add(sleeve);
      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      forearm.position.y = -0.34;
      forearm.updateMatrix();
      forearm.matrixAutoUpdate = false;
      pivot.add(forearm);
      return pivot;
    };

    const leftArm = makeArm(-0.29);
    const rightArm = makeArm(0.29);
    group.add(leftArm, rightArm);

    const head = new THREE.Mesh(
      this.getGeo('custHeadGeo', () => new THREE.BoxGeometry(0.28, 0.28, 0.28)),
      skinMat
    );
    head.position.y = 1.44;
    head.updateMatrix();
    head.matrixAutoUpdate = false;
    group.add(head);

    // Minimarket cap matching player color
    const capCrown = new THREE.Mesh(
      this.getGeo('coopCapGeo', () => new THREE.BoxGeometry(0.3, 0.11, 0.3)),
      shirtMat
    );
    capCrown.position.set(0, 1.58, 0);
    capCrown.updateMatrix();
    capCrown.matrixAutoUpdate = false;
    const capBrim = new THREE.Mesh(
      this.getGeo('coopCapBrimGeo', () => new THREE.BoxGeometry(0.28, 0.035, 0.14)),
      apronMat
    );
    capBrim.position.set(0, 1.54, 0.18);
    capBrim.updateMatrix();
    capBrim.matrixAutoUpdate = false;
    group.add(capCrown, capBrim);

    const remoteEyesGeo = this.getGeo('remoteEyesMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [-0.06, 1.44, 0.142] },
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [0.06, 1.44, 0.142] },
      ])
    );
    const remoteEyesMesh = new THREE.Mesh(remoteEyesGeo, shoeMat);
    remoteEyesMesh.matrixAutoUpdate = false;
    group.add(remoteEyesMesh);

    // Slot for held crate carried in front
    const heldBoxGroup = new THREE.Group();
    heldBoxGroup.position.set(0, 0.92, 0.38);
    heldBoxGroup.updateMatrix();
    heldBoxGroup.matrixAutoUpdate = false;
    group.add(heldBoxGroup);

    // Slot for held cleaning tool attached to right arm
    const heldToolGroup = new THREE.Group();
    heldToolGroup.position.set(0, -0.44, 0.06);
    heldToolGroup.rotation.set(0.55, 0, -0.08);
    rightArm.add(heldToolGroup);

    // Floating nametag sprite
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(12, 10, 9, 0.84)';
      ctx.beginPath();
      ctx.roundRect(12, 8, canvas.width - 24, canvas.height - 16, 18);
      ctx.fill();
      ctx.strokeStyle = shirtColorHex;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#fafaf9';
      ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(playerName.slice(0, 16), canvas.width / 2, canvas.height / 2 + 1);
    }
    const nametagTexture = new THREE.CanvasTexture(canvas);
    nametagTexture.colorSpace = THREE.SRGBColorSpace;
    const nametagSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: nametagTexture, transparent: true, depthWrite: false })
    );
    nametagSprite.position.set(0, 1.94, 0);
    nametagSprite.scale.set(1.15, 0.26, 1);
    group.add(nametagSprite);

    const remoteShadow = this.createContactShadow(0.65, 0.65, 0.35);
    remoteShadow.updateMatrix();
    remoteShadow.matrixAutoUpdate = false;
    group.add(remoteShadow);

    return {
      group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      heldBoxGroup,
      heldToolGroup,
      nametagSprite,
      nametagTexture,
    };
  }

  public createWarehouseStaffModel(staffName: string, vestColorHex: string): RemotePlayerMeshParts {
    const group = new THREE.Group();
    const skinMat = this.getMat('custSkin', () =>
      this.mat({ color: 0xf1c27d, roughness: 0.65 })
    );
    const shirtMat = this.getMat('staffBaseShirt', () =>
      this.mat({ color: 0x1e293b, roughness: 0.72 })
    );
    const vestMat = this.getMat(`staffVest:${vestColorHex}`, () =>
      this.mat({ color: new THREE.Color(vestColorHex), roughness: 0.62 })
    );
    const stripeMat = this.getMat('staffReflectiveStripe', () =>
      this.mat({ color: 0xfef08a, roughness: 0.35 })
    );
    const pantsMat = this.getMat('custPants', () =>
      this.mat({ color: 0x334155, roughness: 0.8 })
    );
    const shoeMat = this.getMat('custShoe', () =>
      this.mat({ color: 0x18181b, roughness: 0.6 })
    );

    const legGeo = this.getGeo('custLegGeo', () => new THREE.BoxGeometry(0.16, 0.64, 0.16));
    const shoeGeo = this.getGeo('custShoeGeo', () => new THREE.BoxGeometry(0.17, 0.1, 0.23));
    const makeLeg = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.32;
      legMesh.updateMatrix();
      legMesh.matrixAutoUpdate = false;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.67, 0.03);
      shoe.updateMatrix();
      shoe.matrixAutoUpdate = false;
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);
    group.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(
      this.getGeo('custTorsoGeo', () => new THREE.BoxGeometry(0.42, 0.56, 0.24)),
      shirtMat
    );
    torso.position.y = 1.0;
    torso.castShadow = true;
    torso.updateMatrix();
    torso.matrixAutoUpdate = false;
    group.add(torso);

    // Warehouse safety vest + yellow reflective stripes
    const vest = new THREE.Mesh(
      this.getGeo('staffVestGeo', () => new THREE.BoxGeometry(0.44, 0.46, 0.26)),
      vestMat
    );
    vest.position.set(0, 0.99, 0);
    vest.updateMatrix();
    vest.matrixAutoUpdate = false;
    group.add(vest);

    const stripe = new THREE.Mesh(
      this.getGeo('staffStripeGeo', () => new THREE.BoxGeometry(0.45, 0.06, 0.27)),
      stripeMat
    );
    stripe.position.set(0, 0.9, 0);
    stripe.updateMatrix();
    stripe.matrixAutoUpdate = false;
    group.add(stripe);

    const sleeveGeo = this.getGeo('custSleeveGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.14));
    const forearmGeo = this.getGeo('custForearmGeo', () => new THREE.BoxGeometry(0.11, 0.28, 0.11));
    const makeArm = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 1.22, 0);
      const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
      sleeve.position.y = -0.11;
      sleeve.updateMatrix();
      sleeve.matrixAutoUpdate = false;
      pivot.add(sleeve);
      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      forearm.position.y = -0.34;
      forearm.updateMatrix();
      forearm.matrixAutoUpdate = false;
      pivot.add(forearm);
      return pivot;
    };

    const leftArm = makeArm(-0.29);
    const rightArm = makeArm(0.29);
    group.add(leftArm, rightArm);

    const head = new THREE.Mesh(
      this.getGeo('custHeadGeo', () => new THREE.BoxGeometry(0.28, 0.28, 0.28)),
      skinMat
    );
    head.position.y = 1.44;
    head.updateMatrix();
    head.matrixAutoUpdate = false;
    group.add(head);

    // Warehouse cap matching vest color
    const capCrown = new THREE.Mesh(
      this.getGeo('coopCapGeo', () => new THREE.BoxGeometry(0.3, 0.11, 0.3)),
      vestMat
    );
    capCrown.position.set(0, 1.58, 0);
    capCrown.updateMatrix();
    capCrown.matrixAutoUpdate = false;
    const capBrim = new THREE.Mesh(
      this.getGeo('coopCapBrimGeo', () => new THREE.BoxGeometry(0.28, 0.035, 0.14)),
      shirtMat
    );
    capBrim.position.set(0, 1.54, 0.18);
    capBrim.updateMatrix();
    capBrim.matrixAutoUpdate = false;
    group.add(capCrown, capBrim);

    const remoteEyesGeo = this.getGeo('remoteEyesMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [-0.06, 1.44, 0.142] },
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [0.06, 1.44, 0.142] },
      ])
    );
    const remoteEyesMesh = new THREE.Mesh(remoteEyesGeo, shoeMat);
    remoteEyesMesh.matrixAutoUpdate = false;
    group.add(remoteEyesMesh);

    const heldBoxGroup = new THREE.Group();
    heldBoxGroup.position.set(0, 0.92, 0.38);
    heldBoxGroup.updateMatrix();
    heldBoxGroup.matrixAutoUpdate = false;
    group.add(heldBoxGroup);

    const heldToolGroup = new THREE.Group();
    heldToolGroup.position.set(0, -0.44, 0.06);
    rightArm.add(heldToolGroup);

    const canvas = document.createElement('canvas');
    canvas.width = 340;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(12, 10, 9, 0.86)';
      ctx.beginPath();
      ctx.roundRect(10, 8, canvas.width - 20, canvas.height - 16, 18);
      ctx.fill();
      ctx.strokeStyle = vestColorHex;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`GUDANG · ${staffName.slice(0, 10)}`, canvas.width / 2, canvas.height / 2 + 1);
    }
    const nametagTexture = new THREE.CanvasTexture(canvas);
    nametagTexture.colorSpace = THREE.SRGBColorSpace;
    const nametagSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: nametagTexture, transparent: true, depthWrite: false })
    );
    nametagSprite.position.set(0, 1.94, 0);
    nametagSprite.scale.set(1.22, 0.26, 1);
    group.add(nametagSprite);

    const staffShadow = this.createContactShadow(0.65, 0.65, 0.35);
    staffShadow.updateMatrix();
    staffShadow.matrixAutoUpdate = false;
    group.add(staffShadow);

    return {
      group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      heldBoxGroup,
      heldToolGroup,
      nametagSprite,
      nametagTexture,
    };
  }

  public createCashierStaffModel(staffName: string, vestColorHex: string): RemotePlayerMeshParts {
    const group = new THREE.Group();
    const skinMat = this.getMat('custSkin', () =>
      this.mat({ color: 0xf1c27d, roughness: 0.65 })
    );
    const shirtMat = this.getMat('cashierShirtMat', () =>
      this.mat({ color: 0xf8fafc, roughness: 0.7 })
    );
    const apronMat = this.getMat(`cashierApron:${vestColorHex}`, () =>
      this.mat({ color: new THREE.Color(vestColorHex), roughness: 0.58 })
    );
    const goldMat = this.getMat('cashierBadgeMat', () =>
      this.mat({ color: 0xfacc15, roughness: 0.35 })
    );
    const pantsMat = this.getMat('custPants', () =>
      this.mat({ color: 0x334155, roughness: 0.8 })
    );
    const shoeMat = this.getMat('custShoe', () =>
      this.mat({ color: 0x18181b, roughness: 0.6 })
    );

    const legGeo = this.getGeo('custLegGeo', () => new THREE.BoxGeometry(0.16, 0.64, 0.16));
    const shoeGeo = this.getGeo('custShoeGeo', () => new THREE.BoxGeometry(0.17, 0.1, 0.23));
    const makeLeg = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.32;
      legMesh.updateMatrix();
      legMesh.matrixAutoUpdate = false;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.67, 0.03);
      shoe.updateMatrix();
      shoe.matrixAutoUpdate = false;
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);
    group.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(
      this.getGeo('custTorsoGeo', () => new THREE.BoxGeometry(0.42, 0.56, 0.24)),
      shirtMat
    );
    torso.position.y = 1.0;
    torso.castShadow = true;
    torso.updateMatrix();
    torso.matrixAutoUpdate = false;
    group.add(torso);

    // Cashier apron front & pocket trim
    const apron = new THREE.Mesh(
      this.getGeo('cashierApronGeo', () => new THREE.BoxGeometry(0.43, 0.5, 0.255)),
      apronMat
    );
    apron.position.set(0, 0.96, 0.01);
    apron.updateMatrix();
    apron.matrixAutoUpdate = false;
    group.add(apron);

    const namePin = new THREE.Mesh(
      this.getGeo('cashierPinGeo', () => new THREE.BoxGeometry(0.11, 0.045, 0.02)),
      goldMat
    );
    namePin.position.set(-0.1, 1.12, 0.14);
    namePin.updateMatrix();
    namePin.matrixAutoUpdate = false;
    group.add(namePin);

    const sleeveGeo = this.getGeo('custSleeveGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.14));
    const forearmGeo = this.getGeo('custForearmGeo', () => new THREE.BoxGeometry(0.11, 0.28, 0.11));
    const makeArm = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 1.22, 0);
      const sleeve = new THREE.Mesh(sleeveGeo, shirtMat);
      sleeve.position.y = -0.11;
      sleeve.updateMatrix();
      sleeve.matrixAutoUpdate = false;
      pivot.add(sleeve);
      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      forearm.position.y = -0.34;
      forearm.updateMatrix();
      forearm.matrixAutoUpdate = false;
      pivot.add(forearm);
      return pivot;
    };

    const leftArm = makeArm(-0.29);
    const rightArm = makeArm(0.29);
    group.add(leftArm, rightArm);

    // Handheld barcode scanner in right hand
    const scannerHandle = new THREE.Mesh(
      this.getGeo('cashierScannerGeo', () => new THREE.BoxGeometry(0.05, 0.12, 0.08)),
      shoeMat
    );
    scannerHandle.position.set(0, -0.45, 0.07);
    scannerHandle.rotation.x = 0.35;
    scannerHandle.updateMatrix();
    scannerHandle.matrixAutoUpdate = false;
    rightArm.add(scannerHandle);

    const head = new THREE.Mesh(
      this.getGeo('custHeadGeo', () => new THREE.BoxGeometry(0.28, 0.28, 0.28)),
      skinMat
    );
    head.position.y = 1.44;
    head.updateMatrix();
    head.matrixAutoUpdate = false;
    group.add(head);

    // Cashier visor cap matching apron color
    const capCrown = new THREE.Mesh(
      this.getGeo('coopCapGeo', () => new THREE.BoxGeometry(0.3, 0.11, 0.3)),
      apronMat
    );
    capCrown.position.set(0, 1.58, 0);
    capCrown.updateMatrix();
    capCrown.matrixAutoUpdate = false;
    const capBrim = new THREE.Mesh(
      this.getGeo('coopCapBrimGeo', () => new THREE.BoxGeometry(0.28, 0.035, 0.14)),
      apronMat
    );
    capBrim.position.set(0, 1.54, 0.18);
    capBrim.updateMatrix();
    capBrim.matrixAutoUpdate = false;
    group.add(capCrown, capBrim);

    const remoteEyesGeo = this.getGeo('remoteEyesMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [-0.06, 1.44, 0.142] },
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [0.06, 1.44, 0.142] },
      ])
    );
    const remoteEyesMesh = new THREE.Mesh(remoteEyesGeo, shoeMat);
    remoteEyesMesh.matrixAutoUpdate = false;
    group.add(remoteEyesMesh);

    const heldBoxGroup = new THREE.Group();
    heldBoxGroup.position.set(0, 0.92, 0.38);
    heldBoxGroup.updateMatrix();
    heldBoxGroup.matrixAutoUpdate = false;
    group.add(heldBoxGroup);

    const heldToolGroup = new THREE.Group();
    heldToolGroup.position.set(0, -0.44, 0.06);
    rightArm.add(heldToolGroup);

    const canvas = document.createElement('canvas');
    canvas.width = 340;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(12, 10, 9, 0.86)';
      ctx.beginPath();
      ctx.roundRect(10, 8, canvas.width - 20, canvas.height - 16, 18);
      ctx.fill();
      ctx.strokeStyle = vestColorHex;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`KASIR · ${staffName.slice(0, 10)}`, canvas.width / 2, canvas.height / 2 + 1);
    }
    const nametagTexture = new THREE.CanvasTexture(canvas);
    nametagTexture.colorSpace = THREE.SRGBColorSpace;
    const nametagSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: nametagTexture, transparent: true, depthWrite: false })
    );
    nametagSprite.position.set(0, 1.94, 0);
    nametagSprite.scale.set(1.22, 0.26, 1);
    group.add(nametagSprite);

    const staffShadow = this.createContactShadow(0.65, 0.65, 0.35);
    staffShadow.updateMatrix();
    staffShadow.matrixAutoUpdate = false;
    group.add(staffShadow);

    return {
      group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      heldBoxGroup,
      heldToolGroup,
      nametagSprite,
      nametagTexture,
    };
  }

  // Twin-door illuminated beverage cooler (2.4m wide x 0.8m deep x 2.35m tall, bottom pivot y=0)
  public createBeverageChiller(): THREE.Group {
    const group = new THREE.Group();
    const cabinetMat = this.getMat('chillerCabinet', () =>
      this.mat({ color: 0xf8fafc, roughness: 0.35, metalness: 0.15 })
    );
    const darkTrimMat = this.getMat('chillerTrim', () =>
      this.mat({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 })
    );
    const chromeMat = this.getMat('chillerChrome', () =>
      this.mat({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 })
    );
    const glowInteriorMat = this.getMat('chillerInteriorGlow', () =>
      this.mat({
        color: 0xe0f2fe,
        emissive: 0xbae6fd,
        emissiveIntensity: 0.5,
        roughness: 0.3,
      })
    );

    // Outer insulated shell (back, top, sides, bottom vent) — sides merged
    const shell = new THREE.Mesh(
      this.getGeo('chillerShellMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(2.4, 2.35, 0.1), pos: [0, 1.175, -0.35] },
          { geo: new THREE.BoxGeometry(0.12, 2.35, 0.78), pos: [-1.14, 1.175, 0] },
          { geo: new THREE.BoxGeometry(0.12, 2.35, 0.78), pos: [1.14, 1.175, 0] },
        ])
      ),
      cabinetMat
    );
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);

    const lowerVent = new THREE.Mesh(
      this.getGeo('chillerLowerVentGeo', () => new THREE.BoxGeometry(2.4, 0.32, 0.78)),
      darkTrimMat
    );
    lowerVent.position.set(0, 0.16, 0);
    group.add(lowerVent);

    const interiorBack = new THREE.Mesh(
      this.getGeo('chillerBackGeo', () => new THREE.PlaneGeometry(2.14, 1.62)),
      glowInteriorMat
    );
    interiorBack.position.set(0, 1.16, -0.29);
    group.add(interiorBack);

    // Top illuminated header canopy
    const headerBox = new THREE.Mesh(
      this.getGeo('chillerHeaderBoxGeo', () => new THREE.BoxGeometry(2.42, 0.34, 0.8)),
      darkTrimMat
    );
    headerBox.position.set(0, 2.18, 0.01);
    headerBox.castShadow = true;
    group.add(headerBox);

    const headerTex = this.getSharedTexture('sign:chiller', () =>
      createSignTexture('MINUMAN DINGIN', 'Segar & Siap Minum', '#0284c7', '#ffffff', this.anisotropy)
    );
    const headerFace = new THREE.Mesh(
      this.getGeo('chillerHeaderFaceGeo', () => new THREE.PlaneGeometry(2.26, 0.26)),
      this.getMat('sign:chiller', () =>
        this.mat({
          map: headerTex,
          emissive: 0xffffff,
          emissiveMap: headerTex,
          emissiveIntensity: 0.35,
          roughness: 0.3,
        })
      )
    );
    headerFace.position.set(0, 2.18, 0.415);
    group.add(headerFace);

    // 4 interior wire shelves (merged) + instanced colorful drink bottles
    const bottleGeo = this.getGeo('chillerBottleGeo', () => new THREE.CylinderGeometry(0.042, 0.045, 0.22, 8));
    const bottleMat = this.getMat('chillerBottleMat', () => this.mat({ roughness: 0.22, metalness: 0.1 }));
    const cols = 12;
    const shelfYs = [0.46, 0.86, 1.26, 1.66];
    const bottles = new THREE.InstancedMesh(bottleGeo, bottleMat, shelfYs.length * cols * 2);
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color(0x0ea5e9),
      new THREE.Color(0x22c55e),
      new THREE.Color(0xf97316),
      new THREE.Color(0xef4444),
      new THREE.Color(0xfacc15),
    ];

    let idx = 0;
    const rackParts = shelfYs.map((sy) => ({
      geo: new THREE.BoxGeometry(2.12, 0.025, 0.58),
      pos: [0, sy, -0.02] as [number, number, number],
    }));
    group.add(new THREE.Mesh(this.getGeo('chillerRacksMerged', () => this.mergePartGeos(rackParts)), chromeMat));

    shelfYs.forEach((sy, sIdx) => {
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = -0.94 + c * 0.17;
          const bz = -0.14 + r * 0.16;
          dummy.position.set(bx, sy + 0.125, bz);
          dummy.scale.set(1, 0.9 + ((c + sIdx) % 3) * 0.08, 1);
          dummy.updateMatrix();
          bottles.setMatrixAt(idx, dummy.matrix);
          bottles.setColorAt(idx, palette[(c + sIdx) % palette.length]);
          idx++;
        }
      }
    });
    bottles.instanceMatrix.needsUpdate = true;
    if (bottles.instanceColor) bottles.instanceColor.needsUpdate = true;
    bottles.computeBoundingSphere();
    group.add(bottles);

    // Twin glass door frames + vertical handles (merged per material)
    const glassMat = this.getMat('chillerGlassMat', () =>
      this.mat({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.24,
        roughness: 0.08,
        metalness: 0.25,
        depthWrite: false,
      })
    );
    group.add(
      new THREE.Mesh(
        this.getGeo('chillerGlassMerged', () =>
          this.mergePartGeos(
            [-0.56, 0.56].map((dx) => ({
              geo: new THREE.PlaneGeometry(1.02, 1.6),
              pos: [dx, 1.16, 0.38] as [number, number, number],
            }))
          )
        ),
        glassMat
      ),
      new THREE.Mesh(
        this.getGeo('chillerFramesMerged', () =>
          this.mergePartGeos(
            [-0.56, 0.56].map((dx, dIdx) => ({
              geo: new THREE.BoxGeometry(0.05, 1.66, 0.04),
              pos: [dx + (dIdx === 0 ? 0.52 : -0.52), 1.16, 0.39] as [number, number, number],
            }))
          )
        ),
        darkTrimMat
      ),
      new THREE.Mesh(
        this.getGeo('chillerHandlesMerged', () =>
          this.mergePartGeos(
            [-0.56, 0.56].map((dx, dIdx) => ({
              geo: new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8),
              pos: [dx + (dIdx === 0 ? 0.44 : -0.44), 1.18, 0.425] as [number, number, number],
            }))
          )
        ),
        chromeMat
      )
    );

    group.add(this.createContactShadow(2.6, 0.95, 0.3));
    return group;
  }

  private static readonly ATLAS_BAY_OFFSETS = [
    0, 12, 24, 36, 48, 60, // General 0..5
    72, 77, 82, // Fruit 6..8
    87, 93, 99, // Fridge 9..11
    105, 117, 129, // Exp 1: General 12, General 13, Fridge 14
    135, 147, 152, // Exp 2: General 15, Fruit 16, Fridge 17
    158, 170, 175, // Exp 3: General 18, Fruit 19, Fridge 20
  ];

  private getAtlasCellIndex(shelfIndex: number, slotIndex: number): number {
    const base = ModelFactory.ATLAS_BAY_OFFSETS[shelfIndex] ?? 0;
    return base + slotIndex;
  }

  // Openable glass-door beverage fridge:
  // Tier 1: 1 door, 3 slots (18 drinks)
  // Tier 2: 2 doors, 4 slots (24 drinks)
  // Tier 3: 2 doors + LED premium, 6 slots (36 drinks)
  public createFridgeUnit(shelfIndex: number, tier: ShelfTier = 1): FridgeUnitResult {
    const group = new THREE.Group();
    const isDouble = tier >= 2;
    const width = tier === 3 ? 1.34 : tier === 2 ? 1.32 : 1.16;
    const depth = 0.74;
    const height = tier === 3 ? 2.40 : tier === 2 ? 2.24 : 2.18;
    const itemsPerSlot = 6;

    const shellMat = this.getMat(tier === 3 ? 'fridgeShellJumbo' : 'fridgeShell', () =>
      this.mat({
        color: tier === 3 ? 0xf1f5f9 : 0xf8fafc,
        roughness: 0.34,
        metalness: tier === 3 ? 0.2 : 0.14,
      })
    );
    const darkMat = this.getMat('fridgeDark', () =>
      this.mat({ color: 0x1e293b, roughness: 0.36, metalness: 0.62 })
    );
    const chromeMat = this.getMat('chillerChrome', () =>
      this.mat({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 })
    );
    const rackMat = this.getMat('fridgeRack', () =>
      this.mat({ color: 0xdbeafe, roughness: 0.28, metalness: 0.55 })
    );
    const glowInteriorMat = this.getMat('chillerInteriorGlow', () =>
      this.mat({
        color: 0xe0f2fe,
        emissive: 0xbae6fd,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      })
    );
    const glassMat = this.getMat('chillerGlassMat', () =>
      this.mat({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0.22,
        roughness: 0.08,
        metalness: 0.2,
        depthWrite: false,
      })
    );

    const sideWallT = isDouble ? 0.06 : 0.07;

    // Merged outer insulated shell (back, left, right, top)
    const shell = new THREE.Mesh(
      this.getGeo(`fridgeShellMerged:t${tier}`, () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(width, height, 0.08), pos: [0, height / 2, -depth / 2 + 0.04] },
          { geo: new THREE.BoxGeometry(sideWallT, height, depth - 0.04), pos: [-width / 2 + sideWallT / 2, height / 2, -0.02] },
          { geo: new THREE.BoxGeometry(sideWallT, height, depth - 0.04), pos: [width / 2 - sideWallT / 2, height / 2, -0.02] },
          { geo: new THREE.BoxGeometry(width, 0.08, depth - 0.04), pos: [0, height - 0.04, -0.02] },
        ])
      ),
      shellMat
    );
    shell.castShadow = true;
    shell.receiveShadow = true;
    group.add(shell);

    // Merged compressor base plinth & top header housing
    const darkTrim = new THREE.Mesh(
      this.getGeo(`fridgeDarkMerged:t${tier}`, () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(width, 0.24, depth), pos: [0, 0.12, 0] },
          { geo: new THREE.BoxGeometry(width + 0.02, 0.28, depth + 0.02), pos: [0, height - 0.14, 0.01] },
        ])
      ),
      darkMat
    );
    darkTrim.castShadow = true;
    group.add(darkTrim);

    // Tier 2 & 3 metallic fascia accent trim along canopy edge
    if (tier >= 2) {
      const fasciaMat = this.getMat(tier === 3 ? 'shelfFasciaGold' : 'shelfFasciaChrome', () =>
        this.mat({
          color: tier === 3 ? 0xfbbf24 : 0xcbd5e1,
          roughness: 0.25,
          metalness: 0.8,
        })
      );
      const fascia = new THREE.Mesh(
        this.getGeo(`fridgeFasciaGeo:t${tier}`, () => new THREE.BoxGeometry(width + 0.03, 0.03, 0.02)),
        fasciaMat
      );
      fascia.position.set(0, height - 0.275, depth / 2 + 0.014);
      group.add(fascia);
    }

    const openingHeight = height - 0.52;
    const doorCenterY = 0.24 + openingHeight / 2;

    // Chilled luminous interior backing plane
    const interiorBack = new THREE.Mesh(
      this.getGeo(`fridgeInteriorBackGeo:t${tier}`, () =>
        new THREE.PlaneGeometry(width - sideWallT * 2 - 0.02, openingHeight - 0.04)
      ),
      glowInteriorMat
    );
    interiorBack.position.set(0, doorCenterY, -depth / 2 + 0.085);
    group.add(interiorBack);

    // Tier 3 cool LED interior accent bar (merged emissive strip, zero dynamic light cost)
    if (tier === 3) {
      const ledStripMat = this.getMat('fridgeLedCool', () =>
        this.mat({
          color: 0xe0f2fe,
          emissive: 0x7dd3fc,
          emissiveIntensity: 0.95,
          roughness: 0.2,
        })
      );
      const ledBar = new THREE.Mesh(
        this.getGeo('fridgeLedJumboMerged', () =>
          this.mergePartGeos([
            { geo: new THREE.BoxGeometry(width - 0.18, 0.02, 0.04), pos: [0, height - 0.30, depth / 2 - 0.12] },
            { geo: new THREE.BoxGeometry(0.024, openingHeight - 0.08, 0.03), pos: [0, doorCenterY, -depth / 2 + 0.10] },
          ])
        ),
        ledStripMat
      );
      group.add(ledBar);
    }

    // Illuminated canopy header face (shared per tier)
    const headerTitle =
      tier === 3 ? 'KULKAS JUMBO' : tier === 2 ? 'KULKAS PRO 2P' : 'MINUMAN SEGAR';
    const headerSub =
      tier === 3
        ? '6 Slot · 2 Pintu LED'
        : tier === 2
          ? '4 Slot · 2 Pintu Kaca'
          : 'Wajib Simpan di Kulkas';
    const headerAccent = tier === 3 ? '#b45309' : tier === 2 ? '#0f766e' : '#0284c7';
    const headerTex = this.getSharedTexture(`sign:fridgeHeader:t${tier}`, () =>
      createSignTexture(headerTitle, headerSub, headerAccent, '#ffffff', this.anisotropy)
    );
    const headerFace = new THREE.Mesh(
      this.getGeo(`fridgeHeaderFaceGeo:t${tier}`, () => new THREE.PlaneGeometry(width - 0.08, 0.22)),
      this.getMat(`sign:fridgeHeaderMat:t${tier}`, () =>
        this.mat({
          map: headerTex,
          emissive: 0xffffff,
          emissiveMap: headerTex,
          emissiveIntensity: 0.3,
          roughness: 0.35,
        })
      )
    );
    headerFace.position.set(0, height - 0.14, depth / 2 + 0.022);
    group.add(headerFace);

    const rackYs =
      tier === 3 ? [1.54, 0.94, 0.34] : tier === 2 ? [1.14, 0.30] : [1.38, 0.84, 0.30];
    const colXs = isDouble ? [-0.30, 0.30] : [0];

    // Interior racks (merged) + thin center divider rail on 2-door units
    const racksMesh = new THREE.Mesh(
      this.getGeo(`fridgeRacksMerged:t${tier}`, () => {
        const parts: { geo: THREE.BufferGeometry; pos: [number, number, number] }[] = rackYs.map(
          (ry) => ({
            geo: new THREE.BoxGeometry(width - sideWallT * 2 - 0.02, 0.03, depth - 0.2),
            pos: [0, ry, -0.01] as [number, number, number],
          })
        );
        if (isDouble) {
          parts.push({
            geo: new THREE.BoxGeometry(0.022, openingHeight - 0.06, depth - 0.24),
            pos: [0, doorCenterY, -0.02],
          });
        }
        return this.mergePartGeos(parts);
      }),
      rackMat
    );
    racksMesh.receiveShadow = true;
    group.add(racksMesh);

    const slotHitGeo = this.getGeo(isDouble ? 'fridgeDoubleSlotHitGeo' : 'fridgeSlotHitGeo', () =>
      new THREE.BoxGeometry(isDouble ? 0.58 : 1.0, 0.52, 0.64)
    );

    const itemAnchors = isDouble
      ? [
          new THREE.Vector3(-0.175, 0, 0.13),
          new THREE.Vector3(0, 0, 0.13),
          new THREE.Vector3(0.175, 0, 0.13),
          new THREE.Vector3(-0.175, 0, -0.13),
          new THREE.Vector3(0, 0, -0.13),
          new THREE.Vector3(0.175, 0, -0.13),
        ]
      : [
          new THREE.Vector3(-0.28, 0, 0.13),
          new THREE.Vector3(0, 0, 0.13),
          new THREE.Vector3(0.28, 0, 0.13),
          new THREE.Vector3(-0.28, 0, -0.13),
          new THREE.Vector3(0, 0, -0.13),
          new THREE.Vector3(0.28, 0, -0.13),
        ];

    // Interactive drink slots (row-major: top-to-bottom, left-to-right)
    const slots: ShelfSlotRef[] = [];
    let slotIndex = 0;
    rackYs.forEach((ry) => {
      colXs.forEach((cx) => {
        const curSlotIndex = slotIndex++;
        const slotGroup = new THREE.Group();
        slotGroup.position.set(cx, ry + 0.015, 0.01);
        group.add(slotGroup);

        const hitMesh = new THREE.Mesh(slotHitGeo, this.getHiddenHitMat());
        hitMesh.position.set(0, 0.24, 0.02);
        hitMesh.visible = false; // Enabled automatically when fridge door opens
        hitMesh.userData = {
          interactType: 'shelf_slot',
          shelfIndex,
          slotIndex: curSlotIndex,
        };
        slotGroup.add(hitMesh);

        const atlasCellIndex = this.getAtlasCellIndex(shelfIndex, curSlotIndex);
        this.updatePriceTagSlot(atlasCellIndex, null, 0, 0, itemsPerSlot);

        const priceTagMesh = new THREE.Mesh(
          this.getPriceTagGeo(atlasCellIndex),
          this.getPriceTagMat()
        );
        priceTagMesh.position.set(0, -0.016, depth / 2 - 0.105);
        priceTagMesh.userData = {
          interactType: 'price_tag',
          shelfIndex,
          slotIndex: curSlotIndex,
        };
        slotGroup.add(priceTagMesh);

        slots.push({
          shelfIndex,
          slotIndex: curSlotIndex,
          atlasCellIndex,
          category: 'fridge',
          productId: null,
          count: 0,
          maxCount: itemsPerSlot,
          group: slotGroup,
          hitMesh,
          priceTagMesh,
          itemAnchors,
          itemMeshes: [],
        });
      });
    });

    if (!isDouble) {
      // Tier 1: single left-hinged glass door
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-width / 2 + 0.06, 1.07, depth / 2 - 0.025);
      group.add(doorPivot);

      const doorFrame = new THREE.Mesh(
        this.getGeo('fridgeDoorFrameMerged', () =>
          this.mergePartGeos([
            { geo: new THREE.BoxGeometry(0.05, 1.62, 0.045), pos: [0.025, 0, 0] },
            { geo: new THREE.BoxGeometry(0.05, 1.62, 0.045), pos: [1.015, 0, 0] },
            { geo: new THREE.BoxGeometry(0.94, 0.055, 0.045), pos: [0.52, 0.782, 0] },
            { geo: new THREE.BoxGeometry(0.94, 0.055, 0.045), pos: [0.52, -0.782, 0] },
          ])
        ),
        darkMat
      );
      doorPivot.add(doorFrame);

      const doorGlass = new THREE.Mesh(
        this.getGeo('fridgeDoorGlassGeo', () => new THREE.PlaneGeometry(0.94, 1.51)),
        glassMat
      );
      doorGlass.position.set(0.52, 0, 0.005);
      doorPivot.add(doorGlass);

      const doorHandle = new THREE.Mesh(
        this.getGeo('fridgeDoorHandleGeo', () => new THREE.CylinderGeometry(0.015, 0.015, 0.38, 8)),
        chromeMat
      );
      doorHandle.position.set(0.97, 0.02, 0.042);
      doorPivot.add(doorHandle);

      const doorHitMesh = new THREE.Mesh(
        this.getGeo('fridgeDoorHitGeo', () => new THREE.BoxGeometry(1.06, 1.66, 0.12)),
        this.getHiddenHitMat()
      );
      doorHitMesh.position.set(0.52, 0, 0.03);
      doorHitMesh.userData = {
        interactType: 'fridge_door',
        shelfIndex,
      };
      doorPivot.add(doorHitMesh);

      group.add(this.createContactShadow(width + 0.22, depth + 0.22, 0.28));
      return { group, slots, doorPivot, doorHitMesh, height, width, depth };
    }

    // Tier 2 & 3: symmetrical double glass doors (left + right pivots)
    const totalInnerW = width - sideWallT * 2;
    const doorW = totalInnerW / 2 - 0.004;
    const frameH = openingHeight - 0.04;
    const stileW = 0.042;
    const glassW = doorW - stileW * 2;
    const glassH = frameH - 0.10;
    const halfRailY = frameH / 2 - 0.025;

    const handleGeo = this.getGeo('fridgeDoorHandleGeo', () =>
      new THREE.CylinderGeometry(0.015, 0.015, 0.38, 8)
    );
    const doorGlassGeo = this.getGeo(`fridgeDoubleDoorGlassGeo:t${tier}`, () =>
      new THREE.PlaneGeometry(glassW, glassH)
    );
    const doorHitGeo = this.getGeo(`fridgeDoubleDoorHitGeo:t${tier}`, () =>
      new THREE.BoxGeometry(doorW + 0.02, frameH + 0.04, 0.12)
    );

    const doorFrameGeo = this.getGeo(`fridgeDoubleDoorFrameMerged:t${tier}`, () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(stileW, frameH, 0.042), pos: [stileW / 2, 0, 0] },
        { geo: new THREE.BoxGeometry(stileW, frameH, 0.042), pos: [doorW - stileW / 2, 0, 0] },
        { geo: new THREE.BoxGeometry(glassW, 0.05, 0.042), pos: [doorW / 2, halfRailY, 0] },
        { geo: new THREE.BoxGeometry(glassW, 0.05, 0.042), pos: [doorW / 2, -halfRailY, 0] },
      ])
    );

    // Left door (hinge on left, extends +X)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-totalInnerW / 2, doorCenterY, depth / 2 - 0.025);
    group.add(doorPivot);

    doorPivot.add(new THREE.Mesh(doorFrameGeo, darkMat));

    const leftGlass = new THREE.Mesh(doorGlassGeo, glassMat);
    leftGlass.position.set(doorW / 2, 0, 0.005);
    doorPivot.add(leftGlass);

    const leftHandle = new THREE.Mesh(handleGeo, chromeMat);
    leftHandle.position.set(doorW - 0.045, 0.02, 0.04);
    doorPivot.add(leftHandle);

    const doorHitMesh = new THREE.Mesh(doorHitGeo, this.getHiddenHitMat());
    doorHitMesh.position.set(doorW / 2, 0, 0.03);
    doorHitMesh.userData = {
      interactType: 'fridge_door',
      shelfIndex,
    };
    doorPivot.add(doorHitMesh);

    // Right door (hinge on right, extends -X; flips frame via scale.x = -1 or mirrored geo)
    const doorPivotRight = new THREE.Group();
    doorPivotRight.position.set(totalInnerW / 2, doorCenterY, depth / 2 - 0.025);
    group.add(doorPivotRight);

    const rightFrame = new THREE.Mesh(
      this.getGeo(`fridgeDoubleDoorFrameRightMerged:t${tier}`, () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(stileW, frameH, 0.042), pos: [-stileW / 2, 0, 0] },
          { geo: new THREE.BoxGeometry(stileW, frameH, 0.042), pos: [-(doorW - stileW / 2), 0, 0] },
          { geo: new THREE.BoxGeometry(glassW, 0.05, 0.042), pos: [-doorW / 2, halfRailY, 0] },
          { geo: new THREE.BoxGeometry(glassW, 0.05, 0.042), pos: [-doorW / 2, -halfRailY, 0] },
        ])
      ),
      darkMat
    );
    doorPivotRight.add(rightFrame);

    const rightGlass = new THREE.Mesh(doorGlassGeo, glassMat);
    rightGlass.position.set(-doorW / 2, 0, 0.005);
    doorPivotRight.add(rightGlass);

    const rightHandle = new THREE.Mesh(handleGeo, chromeMat);
    rightHandle.position.set(-(doorW - 0.045), 0.02, 0.04);
    doorPivotRight.add(rightHandle);

    const doorHitMeshRight = new THREE.Mesh(doorHitGeo, this.getHiddenHitMat());
    doorHitMeshRight.position.set(-doorW / 2, 0, 0.03);
    doorHitMeshRight.userData = {
      interactType: 'fridge_door',
      shelfIndex,
    };
    doorPivotRight.add(doorHitMeshRight);

    group.add(this.createContactShadow(width + 0.22, depth + 0.22, 0.28));
    return {
      group,
      slots,
      doorPivot,
      doorHitMesh,
      doorPivotRight,
      doorHitMeshRight,
      height,
      width,
      depth,
    };
  }

  // Rustic wooden fresh produce & fruit display stand (2.5m wide x 0.82m deep, bottom pivot y=0)
  public createProduceStand(): THREE.Group {
    const group = new THREE.Group();
    const woodTex = this.getSharedTexture('woodGrain', () => createWoodGrainTexture(this.anisotropy));
    const woodMat = this.getMat('fruitRackWood', () => this.mat({ map: woodTex, roughness: 0.78 }));
    const darkWoodMat = this.getMat('fruitRackDarkWood', () => this.mat({ color: 0x5c3a21, roughness: 0.85 }));
    const awningTex = this.getSharedTexture('awning', () => createAwningTexture(this.anisotropy));

    // Base cabinet
    const base = new THREE.Mesh(
      this.getGeo('produceBaseGeo', () => new THREE.BoxGeometry(2.5, 0.78, 0.82)),
      woodMat
    );
    base.position.y = 0.39;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Slanted display deck + canopy posts (merged)
    const deckAndPosts = new THREE.Mesh(
      this.getGeo('produceDeckPostsMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(2.44, 0.06, 0.78), pos: [0, 0.86, 0.02], rot: [0.22, 0, 0] },
          { geo: new THREE.BoxGeometry(0.08, 1.45, 0.08), pos: [-1.16, 1.5, -0.34] },
          { geo: new THREE.BoxGeometry(0.08, 1.45, 0.08), pos: [1.16, 1.5, -0.34] },
        ])
      ),
      darkWoodMat
    );
    deckAndPosts.castShadow = true;
    group.add(deckAndPosts);

    const awning = new THREE.Mesh(
      this.getGeo('produceAwningGeo', () => new THREE.BoxGeometry(2.58, 0.06, 0.92)),
      this.getMat('fruitAwningMat', () => this.mat({ map: awningTex, roughness: 0.65 }))
    );
    awning.position.set(0, 2.15, 0.02);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    group.add(awning);

    const signTex = this.getSharedTexture('sign:produceStand', () =>
      createSignTexture('BUAH & ROTI SEGAR', 'Dipetik Setiap Pagi', '#15803d', '#fef9c3', this.anisotropy)
    );
    const sign = new THREE.Mesh(
      this.getGeo('produceSignGeo', () => new THREE.BoxGeometry(2.1, 0.26, 0.05)),
      this.getMat('sign:produceStand', () => this.mat({ map: signTex, roughness: 0.45 }))
    );
    sign.position.set(0, 1.82, -0.3);
    group.add(sign);

    // 3 wooden crates filled with colorful apples, oranges, and green melons (InstancedMesh)
    const crateOffsets = [-0.78, 0, 0.78];
    const fruitGeo = this.getGeo('produceFruitGeo', () => new THREE.SphereGeometry(0.068, 10, 8));
    const fruitMat = this.getMat('produceFruitMat', () => this.mat({ roughness: 0.45, metalness: 0.02 }));
    const fruits = new THREE.InstancedMesh(fruitGeo, fruitMat, 3 * 12);
    const dummy = new THREE.Object3D();
    const crateColors = [
      new THREE.Color(0xdc2626), // Red apples
      new THREE.Color(0xf97316), // Oranges
      new THREE.Color(0x65a30d), // Green apples/pears
    ];

    let fIdx = 0;
    const crateBoxGeo = this.getGeo('produceCrateGeo', () => new THREE.BoxGeometry(0.68, 0.14, 0.56));
    crateOffsets.forEach((cx, cIdx) => {
      const crateBox = new THREE.Mesh(crateBoxGeo, woodMat);
      crateBox.position.set(cx, 0.94, 0.04);
      crateBox.rotation.x = 0.22;
      group.add(crateBox);

      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 4; col++) {
          const lx = cx + (col - 1.5) * 0.145;
          const lz = -0.1 + r * 0.14;
          const ly = 1.03 - lz * 0.22;
          dummy.position.set(lx, ly, lz);
          dummy.scale.set(1, 0.92, 1);
          dummy.updateMatrix();
          fruits.setMatrixAt(fIdx, dummy.matrix);
          fruits.setColorAt(fIdx, crateColors[cIdx]);
          fIdx++;
        }
      }
    });
    fruits.instanceMatrix.needsUpdate = true;
    if (fruits.instanceColor) fruits.instanceColor.needsUpdate = true;
    fruits.computeBoundingSphere();
    group.add(fruits);

    group.add(this.createContactShadow(2.7, 1.05, 0.28));
    return group;
  }

  // Sliding glass-top ice cream chest freezer (2.0m wide x 0.8m deep, bottom pivot y=0)
  public createIceCreamFreezer(): THREE.Group {
    const group = new THREE.Group();
    const bodyMat = this.getMat('freezerBody', () =>
      this.mat({ color: 0xf8fafc, roughness: 0.35, metalness: 0.1 })
    );
    const rimMat = this.getMat('freezerRim', () =>
      this.mat({ color: 0x0284c7, roughness: 0.4, metalness: 0.2 })
    );

    const body = new THREE.Mesh(
      this.getGeo('freezerBodyGeo', () => new THREE.BoxGeometry(2.0, 0.82, 0.82)),
      bodyMat
    );
    body.position.y = 0.41;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const rim = new THREE.Mesh(
      this.getGeo('freezerRimGeo', () => new THREE.BoxGeometry(2.04, 0.1, 0.86)),
      rimMat
    );
    rim.position.y = 0.84;
    group.add(rim);

    const signTex = this.getSharedTexture('sign:freezer', () =>
      createSignTexture('ES KRIM SEGAR', 'Cokelat · Stroberi · Vanila', '#0284c7', '#ffffff', this.anisotropy)
    );
    const frontBanner = new THREE.Mesh(
      this.getGeo('freezerBannerGeo', () => new THREE.PlaneGeometry(1.78, 0.34)),
      this.getMat('sign:freezer', () => this.mat({ map: signTex, roughness: 0.4 }))
    );
    frontBanner.position.set(0, 0.46, 0.415);
    group.add(frontBanner);

    // Colorful ice cream tubs inside under glass lid (1 instanced draw call instead of 6)
    const tubColors = [0xf43f5e, 0xfef08a, 0x78350f, 0x4ade80, 0x38bdf8, 0xc084fc];
    const tubGeo = this.getGeo('freezerTubGeo', () => new THREE.BoxGeometry(0.28, 0.12, 0.56));
    const tubMat = this.getMat('freezerTubMat', () => this.mat({ roughness: 0.4 }));
    const tubs = new THREE.InstancedMesh(tubGeo, tubMat, tubColors.length);
    const dummy = new THREE.Object3D();
    const cTmp = new THREE.Color();
    tubColors.forEach((col, i) => {
      dummy.position.set(-0.76 + i * 0.304, 0.78, 0);
      dummy.updateMatrix();
      tubs.setMatrixAt(i, dummy.matrix);
      tubs.setColorAt(i, cTmp.setHex(col));
    });
    tubs.instanceMatrix.needsUpdate = true;
    if (tubs.instanceColor) tubs.instanceColor.needsUpdate = true;
    tubs.computeBoundingSphere();
    group.add(tubs);

    const glassTop = new THREE.Mesh(
      this.getGeo('freezerGlassGeo', () => new THREE.PlaneGeometry(1.88, 0.68)),
      this.getMat('freezerGlassMat', () =>
        this.mat({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.32,
          roughness: 0.08,
          metalness: 0.2,
          depthWrite: false,
        })
      )
    );
    glassTop.rotation.x = -Math.PI / 2;
    glassTop.position.y = 0.895;
    group.add(glassTop);

    group.add(this.createContactShadow(2.2, 1.0, 0.28));
    return group;
  }

  // Potted botanical indoor plant (composite multi-leaf group, bottom pivot y=0)
  public createIndoorPlant(variant: 'tall' | 'medium' = 'tall'): THREE.Group {
    const group = new THREE.Group();
    const scale = variant === 'tall' ? 1.05 : 0.78;
    const potMat = this.getMat('plantPotMat', () => this.mat({ color: 0xc2410c, roughness: 0.75 }));
    const soilMat = this.getMat('plantSoilMat', () => this.mat({ color: 0x3f2e21, roughness: 0.95 }));
    const leafMat1 = this.getMat('plantLeaf1Mat', () =>
      this.mat({ color: 0x15803d, roughness: 0.55, side: THREE.DoubleSide })
    );
    const leafMat2 = this.getMat('plantLeaf2Mat', () =>
      this.mat({ color: 0x22c55e, roughness: 0.5, side: THREE.DoubleSide })
    );

    const potMesh = new THREE.Mesh(
      this.getGeo('plantPotMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.22, 0.16, 0.36, 12), pos: [0, 0.18, 0] },
          { geo: new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), pos: [0, 0.35, 0] },
        ])
      ),
      potMat
    );
    potMesh.castShadow = true;
    potMesh.receiveShadow = true;
    group.add(potMesh);

    const soil = new THREE.Mesh(
      this.getGeo('plantSoilGeo', () => new THREE.CylinderGeometry(0.2, 0.2, 0.02, 10)),
      soilMat
    );
    soil.position.y = 0.34;
    group.add(soil);

    const leaves1Geo = this.getGeo('plantLeaves1Merged', () => {
      const leafParts1: { geo: THREE.BufferGeometry; pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }[] = [];
      const leafCount = 9;
      for (let i = 0; i < leafCount; i++) {
        if (i % 2 !== 0) continue;
        const angle = (i / leafCount) * Math.PI * 2;
        const g = new THREE.ConeGeometry(0.11, 0.62, 5);
        g.scale(1.2, 1, 0.25);
        g.rotateX(0.42);
        g.translate(0, 0.34, 0.12);
        g.rotateY(angle);
        g.translate(0, 0.34, 0);
        leafParts1.push({ geo: g, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] });
      }
      return this.mergePartGeos(leafParts1);
    });
    const leaves2Geo = this.getGeo('plantLeaves2Merged', () => {
      const leafParts2: { geo: THREE.BufferGeometry; pos: [number, number, number]; rot: [number, number, number]; scale: [number, number, number] }[] = [];
      const leafCount = 9;
      for (let i = 0; i < leafCount; i++) {
        if (i % 2 === 0) continue;
        const angle = (i / leafCount) * Math.PI * 2 + 0.2;
        const g = new THREE.ConeGeometry(0.11, 0.48, 5);
        g.scale(1.2, 1, 0.25);
        g.rotateX(0.72);
        g.translate(0, 0.26, 0.18);
        g.rotateY(angle);
        g.translate(0, 0.34, 0);
        leafParts2.push({ geo: g, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1] });
      }
      return this.mergePartGeos(leafParts2);
    });
    const leaves1 = new THREE.Mesh(leaves1Geo, leafMat1);
    const leaves2 = new THREE.Mesh(leaves2Geo, leafMat2);
    group.add(leaves1, leaves2);

    group.scale.setScalar(scale);
    group.add(this.createContactShadow(0.55 * scale, 0.55 * scale, 0.28));
    return group;
  }

  // Stacked shopping baskets on chrome stand near store entrance
  public createBasketStack(): THREE.Group {
    const group = new THREE.Group();
    const chromeMat = this.getMat('chillerChrome', () =>
      this.mat({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 })
    );
    const basketMat = this.getMat('custBasketMat', () =>
      this.mat({ color: 0xea580c, roughness: 0.45 })
    );
    const accentMat = this.getMat('basketGreenMat', () =>
      this.mat({ color: 0x16a34a, roughness: 0.45 })
    );

    const standMesh = new THREE.Mesh(
      this.getGeo('basketStandMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(0.5, 0.06, 0.4), pos: [0, 0.03, 0] },
          { geo: new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8), pos: [0, 0.45, -0.2] },
        ])
      ),
      chromeMat
    );
    group.add(standMesh);

    const evenBaskets = new THREE.Mesh(
      this.getGeo('basketEvenMerged', () =>
        this.mergePartGeos(
          [0, 2, 4].map((i) => ({
            geo: new THREE.BoxGeometry(0.44, 0.11, 0.32),
            pos: [0, 0.12 + i * 0.09, 0] as [number, number, number],
          }))
        )
      ),
      basketMat
    );
    const oddBaskets = new THREE.Mesh(
      this.getGeo('basketOddMerged', () =>
        this.mergePartGeos(
          [1, 3, 5].map((i) => ({
            geo: new THREE.BoxGeometry(0.44, 0.11, 0.32),
            pos: [0, 0.12 + i * 0.09, 0] as [number, number, number],
          }))
        )
      ),
      accentMat
    );
    group.add(evenBaskets, oddBaskets);

    const topSign = new THREE.Mesh(
      this.getGeo('basketSignGeo', () => new THREE.BoxGeometry(0.36, 0.18, 0.025)),
      this.getMat('basketSignMat', () => this.mat({ color: 0x15803d, roughness: 0.4 }))
    );
    topSign.position.set(0, 0.94, -0.2);
    group.add(topSign);

    group.add(this.createContactShadow(0.6, 0.5, 0.28));
    return group;
  }

  // Folding steel hand-trolley for warehouse corner (merged per material)
  public createWarehouseTrolley(): THREE.Group {
    const group = new THREE.Group();
    const frameMat = this.getMat('trolleyFrameMat', () =>
      this.mat({ color: 0x2563eb, roughness: 0.4, metalness: 0.55 })
    );
    const rubberMat = this.getMat('trolleyRubberMat', () =>
      this.mat({ color: 0x18181b, roughness: 0.85 })
    );

    const frameMesh = new THREE.Mesh(
      this.getGeo('trolleyFrameMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(0.56, 0.05, 0.84), pos: [0, 0.14, 0] },
          ...[-0.24, 0.24].map((hx) => ({
            geo: new THREE.CylinderGeometry(0.018, 0.018, 0.85, 8),
            pos: [hx, 0.56, -0.38] as [number, number, number],
          })),
        ])
      ),
      frameMat
    );
    frameMesh.castShadow = true;
    group.add(frameMesh);

    const rubberMesh = new THREE.Mesh(
      this.getGeo('trolleyRubberMerged', () =>
        this.mergePartGeos([
          ...[
            [-0.22, -0.34],
            [0.22, -0.34],
            [-0.22, 0.34],
            [0.22, 0.34],
          ].map(([wx, wz]) => ({
            geo: new THREE.CylinderGeometry(0.065, 0.065, 0.04, 10),
            pos: [wx, 0.065, wz] as [number, number, number],
            rot: [0, 0, Math.PI / 2] as [number, number, number],
          })),
          { geo: new THREE.CylinderGeometry(0.02, 0.02, 0.52, 8), pos: [0, 0.98, -0.38], rot: [0, 0, Math.PI / 2] },
        ])
      ),
      rubberMat
    );
    group.add(rubberMesh);

    group.add(this.createContactShadow(0.68, 0.95, 0.25));
    return group;
  }

  // Wall-mounted Fire Extinguisher (APAR) (merged per material)
  public createFireExtinguisher(): THREE.Group {
    const group = new THREE.Group();
    const redMat = this.getMat('aparRedMat', () =>
      this.mat({ color: 0xdc2626, roughness: 0.35, metalness: 0.35 })
    );
    const blackMat = this.getMat('aparBlackMat', () =>
      this.mat({ color: 0x18181b, roughness: 0.5, metalness: 0.4 })
    );

    const bodyMesh = new THREE.Mesh(
      this.getGeo('aparRedMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.085, 0.085, 0.46, 12), pos: [0, 0.23, 0] },
          { geo: new THREE.SphereGeometry(0.085, 12, 8), pos: [0, 0.46, 0] },
        ])
      ),
      redMat
    );
    group.add(bodyMesh);

    const trimMesh = new THREE.Mesh(
      this.getGeo('aparBlackMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.022, 0.025, 0.08, 8), pos: [0, 0.56, 0] },
          { geo: new THREE.ConeGeometry(0.028, 0.14, 8), pos: [0.08, 0.36, 0.04], rot: [0.4, 0, 0] },
        ])
      ),
      blackMat
    );
    group.add(trimMesh);

    return group;
  }

  // Swivel office chair for the computer desk (merged per material)
  public createOfficeChair(): THREE.Group {
    const group = new THREE.Group();
    const metalMat = this.getMat('chairMetalMat', () =>
      this.mat({ color: 0x334155, roughness: 0.3, metalness: 0.75 })
    );
    const fabricMat = this.getMat('chairFabricMat', () =>
      this.mat({ color: 0x1e293b, roughness: 0.85 })
    );

    const metalMesh = new THREE.Mesh(
      this.getGeo('chairMetalMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), pos: [0, 0.24, 0] },
          { geo: new THREE.BoxGeometry(0.06, 0.44, 0.04), pos: [0, 0.65, -0.22] },
          ...[0, 1, 2, 3, 4].map((i) => {
            const angle = (i / 5) * Math.PI * 2;
            return {
              geo: new THREE.BoxGeometry(0.04, 0.03, 0.28),
              pos: [Math.sin(angle) * 0.14, 0.06, Math.cos(angle) * 0.14] as [number, number, number],
              rot: [0, angle, 0] as [number, number, number],
            };
          }),
        ])
      ),
      metalMat
    );
    group.add(metalMesh);

    const fabricMesh = new THREE.Mesh(
      this.getGeo('chairFabricMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(0.46, 0.08, 0.46), pos: [0, 0.45, 0] },
          { geo: new THREE.BoxGeometry(0.42, 0.38, 0.07), pos: [0, 0.82, -0.2] },
        ])
      ),
      fabricMat
    );
    group.add(fabricMesh);

    group.add(this.createContactShadow(0.6, 0.6, 0.26));
    return group;
  }

  // Split AC wall unit
  public createAcUnit(): THREE.Group {
    const group = new THREE.Group();
    const bodyMat = this.getMat('acBodyMat', () =>
      this.mat({ color: 0xf8fafc, roughness: 0.3, metalness: 0.08 })
    );
    const ventMat = this.getMat('acVentMat', () => this.mat({ color: 0x334155, roughness: 0.5 }));

    const body = new THREE.Mesh(
      this.getGeo('acBodyGeo', () => new THREE.BoxGeometry(1.15, 0.32, 0.24)),
      bodyMat
    );
    group.add(body);

    const vent = new THREE.Mesh(
      this.getGeo('acVentGeo', () => new THREE.BoxGeometry(1.02, 0.05, 0.06)),
      ventMat
    );
    vent.position.set(0, -0.1, 0.11);
    group.add(vent);

    const led = new THREE.Mesh(
      this.getGeo('acLedGeo', () => new THREE.BoxGeometry(0.06, 0.02, 0.01)),
      this.getMat('acLedMat', () =>
        this.mat({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.9 })
      )
    );
    led.position.set(0.44, -0.02, 0.122);
    group.add(led);

    return group;
  }

  // Wall clock with dynamic rotating hands
  public createWallClock(): {
    group: THREE.Group;
    hourHand: THREE.Object3D;
    minuteHand: THREE.Object3D;
  } {
    const group = new THREE.Group();
    const rim = new THREE.Mesh(
      this.getGeo('clockRimGeo', () => new THREE.CylinderGeometry(0.28, 0.28, 0.05, 24)),
      this.getMat('clockRimMat', () => this.mat({ color: 0x15803d, roughness: 0.35, metalness: 0.3 }))
    );
    rim.rotation.x = Math.PI / 2;
    group.add(rim);

    const faceTex = this.getSharedTexture('clockFace', () => createClockFaceTexture(this.anisotropy));
    const face = new THREE.Mesh(
      this.getGeo('clockFaceGeo', () => new THREE.CircleGeometry(0.24, 24)),
      this.getMat('clockFaceMat', () => this.mat({ map: faceTex, roughness: 0.3 }))
    );
    face.position.z = 0.027;
    group.add(face);

    const handMat = this.getMat('clockHandMat', () => this.mat({ color: 0x0f172a, roughness: 0.4 }));
    const hourHand = new THREE.Group();
    hourHand.position.z = 0.032;
    const hMesh = new THREE.Mesh(
      this.getGeo('clockHourGeo', () => new THREE.BoxGeometry(0.018, 0.12, 0.008)),
      handMat
    );
    hMesh.position.y = 0.05;
    hourHand.add(hMesh);
    group.add(hourHand);

    const minuteHand = new THREE.Group();
    minuteHand.position.z = 0.036;
    const mMesh = new THREE.Mesh(
      this.getGeo('clockMinuteGeo', () => new THREE.BoxGeometry(0.012, 0.18, 0.008)),
      handMat
    );
    mMesh.position.y = 0.08;
    minuteHand.add(mMesh);
    group.add(minuteHand);

    return { group, hourHand, minuteHand };
  }

  // Striped storefront awning + decorative outdoor planters, bench, streetlamp, road details & across-the-street shophouses
  public createOutdoorStorefront(): THREE.Group {
    const group = new THREE.Group();

    // 1. Striped fabric canopy awning spanning the storefront (Z = 6.6 .. 7.75, Y = 2.65)
    const awningTex = this.getSharedTexture('awning', () => createAwningTexture(this.anisotropy));
    const outdoorAwningMat = this.getMat('outdoorAwningMat', () =>
      this.mat({ map: awningTex, roughness: 0.7 })
    );
    const awning = new THREE.Mesh(
      this.getGeo('outdoorAwningGeo', () => new THREE.BoxGeometry(14.8, 0.08, 1.35)),
      outdoorAwningMat
    );
    awning.position.set(0, 2.7, 7.15);
    awning.rotation.x = 0.25;
    awning.castShadow = true;
    group.add(awning);

    const awningTrim = new THREE.Mesh(
      this.getGeo('outdoorAwningTrimGeo', () => new THREE.BoxGeometry(14.8, 0.18, 0.04)),
      outdoorAwningMat
    );
    awningTrim.position.set(0, 2.45, 7.8);
    group.add(awningTrim);

    // 2. Sidewalk curbstone & brick border
    const curbMat = this.getMat('outdoorCurbMat', () => this.mat({ color: 0x94a3b8, roughness: 0.85 }));
    const curb = new THREE.Mesh(
      this.getGeo('outdoorCurbGeo', () => new THREE.BoxGeometry(36, 0.14, 0.28)),
      curbMat
    );
    curb.position.set(0, 0.05, 10.95);
    group.add(curb);

    // 3. Flanking entrance planters with lush green shrubs (merged per material)
    const planterMat = this.getMat('outdoorPlanterMat', () => this.mat({ color: 0xd97706, roughness: 0.8 }));
    const shrubMat = this.getMat('outdoorShrubMat', () => this.mat({ color: 0x16a34a, roughness: 0.75 }));
    const blossomMat = this.getMat('outdoorBlossomMat', () => this.mat({ color: 0xfef08a, roughness: 0.6 }));
    const planterBoxes = new THREE.Mesh(
      this.getGeo('outdoorPlantersMerged', () =>
        this.mergePartGeos(
          [-2.05, 2.05].map((px) => ({
            geo: new THREE.BoxGeometry(0.95, 0.42, 0.55),
            pos: [px, 0.21, 7.05] as [number, number, number],
          }))
        )
      ),
      planterMat
    );
    group.add(planterBoxes);

    group.add(
      new THREE.Mesh(
        this.getGeo('outdoorBushesMerged', () => {
          const bushParts: { geo: THREE.BufferGeometry; pos: [number, number, number] }[] = [];
          [-2.05, 2.05].forEach((px) => {
            [-0.25, 0, 0.25].forEach((sx, si) => {
              bushParts.push({
                geo: new THREE.DodecahedronGeometry(0.24, 0),
                pos: [px + sx, 0.52 + (si === 1 ? 0.06 : 0), 7.05],
              });
            });
          });
          return this.mergePartGeos(bushParts);
        }),
        shrubMat
      ),
      new THREE.Mesh(
        this.getGeo('outdoorFlowersMerged', () => {
          const flowerParts: { geo: THREE.BufferGeometry; pos: [number, number, number] }[] = [];
          [-2.05, 2.05].forEach((px) => {
            flowerParts.push({
              geo: new THREE.SphereGeometry(0.06, 6, 6),
              pos: [px, 0.74, 7.12],
            });
          });
          return this.mergePartGeos(flowerParts);
        }),
        blossomMat
      )
    );

    // 4. Outdoor park bench on left sidewalk (merged wood & iron)
    const benchWood = this.getMat('outdoorBenchWoodMat', () => this.mat({ color: 0xb45309, roughness: 0.75 }));
    const benchIron = this.getMat('outdoorBenchIronMat', () =>
      this.mat({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 })
    );
    const benchGroup = new THREE.Group();
    benchGroup.position.set(-4.4, 0, 8.6);
    const benchWoodMesh = new THREE.Mesh(
      this.getGeo('outdoorBenchWoodMerged', () =>
        this.mergePartGeos([
          { geo: new THREE.BoxGeometry(1.6, 0.06, 0.46), pos: [0, 0.44, 0] },
          { geo: new THREE.BoxGeometry(1.6, 0.36, 0.06), pos: [0, 0.72, -0.2], rot: [-0.15, 0, 0] },
        ])
      ),
      benchWood
    );
    benchGroup.add(benchWoodMesh);
    const benchIronMesh = new THREE.Mesh(
      this.getGeo('outdoorBenchIronMerged', () =>
        this.mergePartGeos(
          [-0.65, 0.65].map((lx) => ({
            geo: new THREE.BoxGeometry(0.08, 0.44, 0.42),
            pos: [lx, 0.22, 0] as [number, number, number],
          }))
        )
      ),
      benchIron
    );
    benchGroup.add(benchIronMesh);
    group.add(benchGroup);

    // 5. Streetlamp on right sidewalk
    const lampGroup = new THREE.Group();
    lampGroup.position.set(4.5, 0, 9.8);
    const lampPole = new THREE.Mesh(
      this.getGeo('outdoorLampPoleGeo', () => new THREE.CylinderGeometry(0.06, 0.09, 3.8, 10)),
      benchIron
    );
    lampPole.position.y = 1.9;
    lampGroup.add(lampPole);
    const lampHead = new THREE.Mesh(
      this.getGeo('outdoorLampHeadGeo', () => new THREE.SphereGeometry(0.22, 10, 8)),
      this.getMat('outdoorLampHeadMat', () =>
        this.mat({
          color: 0xfef9c3,
          emissive: 0xfde047,
          emissiveIntensity: 0.45,
          roughness: 0.2,
        })
      )
    );
    lampHead.position.y = 3.92;
    lampGroup.add(lampHead);
    group.add(lampGroup);

    // 6. Road dashed center markings & pedestrian zebra stripes (15 meshes merged into 1!)
    const roadLineMat = this.getMat('outdoorRoadLineMat', () => this.mat({ color: 0xf8fafc, roughness: 0.8 }));
    group.add(
      new THREE.Mesh(
        this.getGeo('outdoorRoadLinesMerged', () => {
          const roadParts: { geo: THREE.BufferGeometry; pos: [number, number, number]; rot: [number, number, number] }[] = [];
          for (let x = -14; x <= 14; x += 3.2) {
            roadParts.push({
              geo: new THREE.PlaneGeometry(1.6, 0.18),
              pos: [x, 0.002, 16.0],
              rot: [-Math.PI / 2, 0, 0],
            });
          }
          for (let i = -2; i <= 2; i++) {
            roadParts.push({
              geo: new THREE.PlaneGeometry(0.45, 2.4),
              pos: [i * 0.72, 0.003, 12.6],
              rot: [-Math.PI / 2, 0, 0],
            });
          }
          return this.mergePartGeos(roadParts);
        }),
        roadLineMat
      )
    );

    // 7. Across-the-street stylized neighborhood shophouses (windows merged into 1 draw call)
    const buildings = [
      { x: -9.5, w: 6.8, h: 6.2, color: 0xfef3c7, trim: 0xd97706 },
      { x: 0, w: 7.4, h: 7.4, color: 0xe0f2fe, trim: 0x0284c7 },
      { x: 9.8, w: 6.6, h: 5.8, color: 0xfce7f3, trim: 0xdb2777 },
    ];
    const winGlassMat = this.getMat('outdoorWinGlassMat', () =>
      this.mat({ color: 0x93c5fd, roughness: 0.2, metalness: 0.3 })
    );
    buildings.forEach((b, bIdx) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(b.x, 0, 24.5);

      const shell = new THREE.Mesh(
        this.getGeo(`outdoorShellGeo:${bIdx}`, () => new THREE.BoxGeometry(b.w, b.h, 4.5)),
        this.getMat(`outdoorShellMat:${b.color}`, () => this.mat({ color: b.color, roughness: 0.85 }))
      );
      shell.position.y = b.h / 2;
      bGroup.add(shell);

      const roofBand = new THREE.Mesh(
        this.getGeo(`outdoorRoofGeo:${bIdx}`, () => new THREE.BoxGeometry(b.w + 0.3, 0.45, 4.7)),
        this.getMat(`outdoorRoofMat:${b.trim}`, () => this.mat({ color: b.trim, roughness: 0.65 }))
      );
      roofBand.position.y = b.h + 0.2;
      bGroup.add(roofBand);

      group.add(bGroup);
    });
    group.add(
      new THREE.Mesh(
        this.getGeo('outdoorBuildingWinsMerged', () => {
          const winParts: { geo: THREE.BufferGeometry; pos: [number, number, number]; rot: [number, number, number] }[] = [];
          buildings.forEach((b) => {
            [-1.8, 0, 1.8].forEach((wx) => {
              winParts.push({
                geo: new THREE.PlaneGeometry(1.0, 1.25),
                pos: [b.x + wx, b.h * 0.62, 24.5 - 2.27],
                rot: [0, Math.PI, 0],
              });
            });
          });
          return this.mergePartGeos(winParts);
        }),
        winGlassMat
      )
    );

    // 8. Exterior Lighted Store Name Fascia Signboard above the awning
    const fasciaFrameMat = this.getMat('outdoorFasciaFrameMat', () =>
      this.mat({ color: 0x0f172a, roughness: 0.4, metalness: 0.55 })
    );
    const fasciaBox = new THREE.Mesh(
      this.getGeo('outdoorFasciaBoxGeo', () => new THREE.BoxGeometry(5.4, 1.15, 0.16)),
      fasciaFrameMat
    );
    fasciaBox.position.set(0, 3.32, 6.72);
    group.add(fasciaBox);

    const exteriorSignTex = createExteriorStoreSignTexture('TOKO SEGAR', this.anisotropy);
    const exteriorSignMat = this.mat({
      map: exteriorSignTex,
      roughness: 0.35,
      emissive: 0x14532d,
      emissiveIntensity: 0.25,
    });
    const exteriorSignFace = new THREE.Mesh(
      this.getGeo('outdoorFasciaFaceGeo', () => new THREE.PlaneGeometry(5.16, 0.96)),
      exteriorSignMat
    );
    exteriorSignFace.position.set(0, 3.32, 6.81);
    group.add(exteriorSignFace);
    group.userData.exteriorSignMesh = exteriorSignFace;

    return group;
  }

  public createDecorationUnit(id: DecorationId): THREE.Group {
    const group = new THREE.Group();

    switch (id) {
      case 'pendant_lamps': {
        const brassMat = this.getMat('decoBrassMat', () =>
          this.mat({ color: 0xd97706, roughness: 0.28, metalness: 0.8 })
        );
        const cordMat = this.getMat('decoCordMat', () =>
          this.mat({ color: 0x1e293b, roughness: 0.7 })
        );
        const shadeMat = this.getMat('decoLampShadeMat', () =>
          this.mat({ color: 0xca8a04, roughness: 0.32, metalness: 0.65, side: THREE.DoubleSide })
        );
        const bulbMat = this.getMat('decoBulbGlowMat', () =>
          this.mat({
            color: 0xfef9c3,
            emissive: 0xfde047,
            emissiveIntensity: 0.9,
            roughness: 0.2,
          })
        );
        [1.1, -1.8, -4.6].forEach((lz) => {
          const lamp = new THREE.Group();
          lamp.position.set(-0.9, 3.55, lz);

          const canopy = new THREE.Mesh(
            this.getGeo('decoCanopyGeo', () => new THREE.CylinderGeometry(0.09, 0.11, 0.05, 12)),
            brassMat
          );
          lamp.add(canopy);

          const cord = new THREE.Mesh(
            this.getGeo('decoLampCordGeo', () => new THREE.CylinderGeometry(0.012, 0.012, 0.52, 8)),
            cordMat
          );
          cord.position.y = -0.26;
          lamp.add(cord);

          const shade = new THREE.Mesh(
            this.getGeo('decoLampConeGeo', () => new THREE.ConeGeometry(0.26, 0.22, 16, 1, true)),
            shadeMat
          );
          shade.position.y = -0.58;
          lamp.add(shade);

          const bulb = new THREE.Mesh(
            this.getGeo('decoLampBulbGeo', () => new THREE.SphereGeometry(0.09, 10, 8)),
            bulbMat
          );
          bulb.position.y = -0.64;
          lamp.add(bulb);

          group.add(lamp);
        });
        break;
      }

      case 'indoor_greenery': {
        const woodMat = this.getMat('decoPlanterWoodMat', () =>
          this.mat({ color: 0x92400e, roughness: 0.78 })
        );
        const soilMat = this.getMat('decoPlanterSoilMat', () =>
          this.mat({ color: 0x3f2e21, roughness: 0.95 })
        );
        const leafMat = this.getMat('decoLeafGreenMat', () =>
          this.mat({ color: 0x16a34a, roughness: 0.72 })
        );
        const flowerMat = this.getMat('decoBlossomCoralMat', () =>
          this.mat({ color: 0xfb7185, roughness: 0.55 })
        );

        [-4.2, 4.2].forEach((px) => {
          const planter = new THREE.Group();
          planter.position.set(px, 0, 6.18);

          const box = new THREE.Mesh(
            this.getGeo('decoWinPlanterBox', () => new THREE.BoxGeometry(1.7, 0.36, 0.28)),
            woodMat
          );
          box.position.y = 0.18;
          planter.add(box);

          const soil = new THREE.Mesh(
            this.getGeo('decoWinPlanterSoil', () => new THREE.BoxGeometry(1.58, 0.04, 0.22)),
            soilMat
          );
          soil.position.y = 0.35;
          planter.add(soil);

          [-0.55, -0.18, 0.18, 0.55].forEach((ox, idx) => {
            const bush = new THREE.Mesh(
              this.getGeo('decoWinBushGeo', () => new THREE.DodecahedronGeometry(0.18, 0)),
              leafMat
            );
            bush.position.set(ox, 0.48 + (idx % 2) * 0.05, 0);
            planter.add(bush);

            if (idx % 2 === 0) {
              const fl = new THREE.Mesh(
                this.getGeo('decoWinFlowerGeo', () => new THREE.SphereGeometry(0.05, 6, 6)),
                flowerMat
              );
              fl.position.set(ox, 0.66, 0.04);
              planter.add(fl);
            }
          });
          group.add(planter);
        });
        break;
      }

      case 'promo_bunting': {
        const rodMat = this.getMat('decoCordMat', () =>
          this.mat({ color: 0x1e293b, roughness: 0.7 })
        );
        const flagColors = [0xef4444, 0xf59e0b, 0x10b981, 0x3b82f6];

        const archGroup = new THREE.Group();
        archGroup.position.set(0, 2.75, 5.4);

        const bar = new THREE.Mesh(
          this.getGeo('decoBuntingBarGeo', () => new THREE.CylinderGeometry(0.015, 0.015, 3.6, 8)),
          rodMat
        );
        bar.rotation.z = Math.PI / 2;
        archGroup.add(bar);

        for (let i = 0; i < 9; i++) {
          const fx = -1.48 + i * 0.37;
          const sagY = -Math.sin((i / 8) * Math.PI) * 0.14;
          const colorHex = flagColors[i % flagColors.length];
          const flag = new THREE.Mesh(
            this.getGeo('decoPennantGeo', () => new THREE.ConeGeometry(0.11, 0.24, 3)),
            this.getMat(`decoPennantMat:${colorHex}`, () =>
              this.mat({ color: colorHex, roughness: 0.65 })
            )
          );
          flag.position.set(fx, -0.12 + sagY, 0);
          flag.rotation.z = Math.PI;
          archGroup.add(flag);
        }
        group.add(archGroup);

        // Two colorful pillar promo boards near front entrance
        const bannerTex = createSignTexture(
          'DISKON HARIAN',
          'Belanja Hemat & Segar',
          '#ea580c',
          '#ffffff',
          this.anisotropy
        );
        const bannerMat = this.mat({ map: bannerTex, roughness: 0.45 });
        [-1.32, 1.32].forEach((bx) => {
          const sign = new THREE.Mesh(
            this.getGeo('decoPillarSignGeo', () => new THREE.PlaneGeometry(0.54, 0.24)),
            bannerMat
          );
          sign.position.set(bx, 2.38, 6.36);
          sign.rotation.y = Math.PI;
          group.add(sign);
        });
        break;
      }

      case 'customer_lounge': {
        const oakMat = this.getMat('decoOakMat', () =>
          this.mat({ color: 0xb45309, roughness: 0.72 })
        );
        const ironMat = this.getMat('decoIronMat', () =>
          this.mat({ color: 0x1e293b, roughness: 0.45, metalness: 0.6 })
        );
        const cushionMat = this.getMat('decoCushionMat', () =>
          this.mat({ color: 0x065f46, roughness: 0.82 })
        );
        const magMatA = this.getMat('decoMagA', () => this.mat({ color: 0xfbbf24, roughness: 0.5 }));
        const magMatB = this.getMat('decoMagB', () => this.mat({ color: 0x38bdf8, roughness: 0.5 }));

        const lounge = new THREE.Group();
        lounge.position.set(4.35, 0, 5.88);
        lounge.rotation.y = Math.PI;

        const seatBase = new THREE.Mesh(
          this.getGeo('decoBenchSeatGeo', () => new THREE.BoxGeometry(1.3, 0.07, 0.44)),
          oakMat
        );
        seatBase.position.set(-0.2, 0.42, 0);
        lounge.add(seatBase);

        const cushion = new THREE.Mesh(
          this.getGeo('decoBenchCushionGeo', () => new THREE.BoxGeometry(1.22, 0.06, 0.38)),
          cushionMat
        );
        cushion.position.set(-0.2, 0.48, 0.01);
        lounge.add(cushion);

        [-0.78, 0.38].forEach((lx) => {
          const leg = new THREE.Mesh(
            this.getGeo('decoBenchLegGeo', () => new THREE.BoxGeometry(0.06, 0.42, 0.38)),
            ironMat
          );
          leg.position.set(lx, 0.21, 0);
          lounge.add(leg);
        });

        // Side magazine rack
        const rack = new THREE.Mesh(
          this.getGeo('decoMagRackGeo', () => new THREE.BoxGeometry(0.32, 0.76, 0.28)),
          oakMat
        );
        rack.position.set(0.66, 0.38, 0);
        lounge.add(rack);

        const mag1 = new THREE.Mesh(
          this.getGeo('decoMagPageGeo', () => new THREE.BoxGeometry(0.22, 0.28, 0.02)),
          magMatA
        );
        mag1.position.set(0.66, 0.78, 0.04);
        mag1.rotation.x = -0.25;
        lounge.add(mag1);

        const mag2 = new THREE.Mesh(
          this.getGeo('decoMagPageGeo', () => new THREE.BoxGeometry(0.22, 0.28, 0.02)),
          magMatB
        );
        mag2.position.set(0.66, 0.68, 0.11);
        mag2.rotation.x = -0.25;
        lounge.add(mag2);

        group.add(lounge);
        break;
      }

      case 'wall_gallery': {
        const frameMat = this.getMat('decoGalleryFrameMat', () =>
          this.mat({ color: 0x451a03, roughness: 0.55 })
        );
        const zPositions = [1.2, -1.3, -3.8];
        zPositions.forEach((pz, idx) => {
          const artGroup = new THREE.Group();
          artGroup.position.set(-7.36, 2.32, pz);
          artGroup.rotation.y = Math.PI / 2;

          const frame = new THREE.Mesh(
            this.getGeo('decoArtFrameGeo', () => new THREE.BoxGeometry(0.76, 0.94, 0.04)),
            frameMat
          );
          artGroup.add(frame);

          const tex = createGalleryArtTexture(idx, this.anisotropy);
          const face = new THREE.Mesh(
            this.getGeo('decoArtFaceGeo', () => new THREE.PlaneGeometry(0.64, 0.82)),
            this.mat({ map: tex, roughness: 0.45 })
          );
          face.position.z = 0.024;
          artGroup.add(face);

          group.add(artGroup);
        });
        break;
      }
    }

    return group;
  }

  public createCleaningToolModel(tool: CleaningToolType): THREE.Group {
    const group = new THREE.Group();
    const metalHandleMat = this.getMat('cleanToolAluminum', () =>
      this.mat({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.65 })
    );
    const bambooHandleMat = this.getMat('cleanToolWood', () =>
      this.mat({ color: 0xb47b44, roughness: 0.72 })
    );
    const bluePlasticMat = this.getMat('cleanToolBlue', () =>
      this.mat({ color: 0x0284c7, roughness: 0.42 })
    );
    const emeraldPlasticMat = this.getMat('cleanToolEmerald', () =>
      this.mat({ color: 0x059669, roughness: 0.45 })
    );
    const gripMat = this.getMat('cleanToolGrip', () =>
      this.mat({ color: 0x1e293b, roughness: 0.75 })
    );

    if (tool === 'mop') {
      const pole = new THREE.Mesh(
        this.getGeo('mopPoleGeo', () => new THREE.CylinderGeometry(0.016, 0.016, 1.12, 10)),
        metalHandleMat
      );
      pole.position.y = 0.66;
      group.add(pole);

      const grip = new THREE.Mesh(
        this.getGeo('cleanToolGripGeo', () => new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10)),
        bluePlasticMat
      );
      grip.position.y = 1.18;
      group.add(grip);

      const collar = new THREE.Mesh(
        this.getGeo('mopCollarGeo', () => new THREE.CylinderGeometry(0.036, 0.048, 0.08, 12)),
        bluePlasticMat
      );
      collar.position.y = 0.11;
      group.add(collar);

      const yarnMat = this.getMat('mopYarnMat', () =>
        this.mat({ color: 0xf8fafc, roughness: 0.92 })
      );
      const yarnCore = new THREE.Mesh(
        this.getGeo('mopYarnCoreGeo', () => new THREE.CylinderGeometry(0.075, 0.125, 0.11, 14)),
        yarnMat
      );
      yarnCore.position.y = 0.055;
      group.add(yarnCore);

      const skirtMat = this.getMat('mopYarnBandMat', () =>
        this.mat({ color: 0xe2e8f0, roughness: 0.94 })
      );
      const skirt = new THREE.Mesh(
        this.getGeo('mopSkirtGeo', () => new THREE.CylinderGeometry(0.11, 0.135, 0.04, 14)),
        skirtMat
      );
      skirt.position.y = 0.02;
      group.add(skirt);
    } else {
      const pole = new THREE.Mesh(
        this.getGeo('broomPoleGeo', () => new THREE.CylinderGeometry(0.015, 0.015, 1.06, 10)),
        bambooHandleMat
      );
      pole.position.y = 0.68;
      group.add(pole);

      const cap = new THREE.Mesh(
        this.getGeo('cleanToolGripGeo', () => new THREE.CylinderGeometry(0.022, 0.022, 0.16, 10)),
        gripMat
      );
      cap.position.y = 1.17;
      group.add(cap);

      const hood = new THREE.Mesh(
        this.getGeo('broomHoodGeo', () => new THREE.BoxGeometry(0.28, 0.065, 0.075)),
        emeraldPlasticMat
      );
      hood.position.y = 0.15;
      group.add(hood);

      const bristleMat = this.getMat('broomBristleMat', () =>
        this.mat({ color: 0xd9a74a, roughness: 0.92 })
      );
      const bristles = new THREE.Mesh(
        this.getGeo('broomBristleGeo', () => new THREE.BoxGeometry(0.31, 0.13, 0.065)),
        bristleMat
      );
      bristles.position.y = 0.065;
      group.add(bristles);

      const stitchBand = new THREE.Mesh(
        this.getGeo('broomStitchGeo', () => new THREE.BoxGeometry(0.315, 0.022, 0.07)),
        gripMat
      );
      stitchBand.position.y = 0.105;
      group.add(stitchBand);
    }

    return group;
  }

  public createCleaningStandModel(): {
    group: THREE.Group;
    mopSlotGroup: THREE.Group;
    broomSlotGroup: THREE.Group;
    mopHitMesh: THREE.Mesh;
    broomHitMesh: THREE.Mesh;
  } {
    const group = new THREE.Group();
    const frameMat = this.getMat('cleanStandFrame', () =>
      this.mat({ color: 0x334155, roughness: 0.5, metalness: 0.45 })
    );
    const trayMat = this.getMat('cleanStandTray', () =>
      this.mat({ color: 0x94a3b8, roughness: 0.45, metalness: 0.3 })
    );
    const bucketMat = this.getMat('cleanStandBucket', () =>
      this.mat({ color: 0xfacc15, roughness: 0.4 })
    );
    const waterMat = this.getMat('cleanStandWater', () =>
      this.mat({ color: 0x38bdf8, roughness: 0.18, transparent: true, opacity: 0.78 })
    );
    const rackWoodMat = this.getMat('cleanStandWood', () =>
      this.mat({ color: 0x78350f, roughness: 0.72 })
    );

    const tray = new THREE.Mesh(
      this.getGeo('cleanStandTrayGeo', () => new THREE.BoxGeometry(0.94, 0.05, 0.52)),
      trayMat
    );
    tray.position.y = 0.025;
    tray.receiveShadow = true;
    group.add(tray);

    const frameParts = this.getGeo('cleanStandFrameMerged', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.05, 1.56, 0.06), pos: [-0.4, 0.78, -0.18] },
        { geo: new THREE.BoxGeometry(0.05, 1.56, 0.06), pos: [0.4, 0.78, -0.18] },
        { geo: new THREE.BoxGeometry(0.86, 0.06, 0.08), pos: [0, 1.12, -0.15] },
        { geo: new THREE.BoxGeometry(0.88, 0.34, 0.06), pos: [0, 1.48, -0.17] },
      ])
    );
    const frameMesh = new THREE.Mesh(frameParts, frameMat);
    frameMesh.castShadow = true;
    group.add(frameMesh);

    const woodRail = new THREE.Mesh(
      this.getGeo('cleanStandRailGeo', () => new THREE.BoxGeometry(0.76, 0.05, 0.07)),
      rackWoodMat
    );
    woodRail.position.set(0, 1.06, -0.09);
    group.add(woodRail);

    const signTex = createSignTexture(
      'ALAT KEBERSIHAN',
      'Pel (Noda) · Sapu (Sampah)',
      '#0f766e',
      '#ffffff',
      this.anisotropy
    );
    const signFace = new THREE.Mesh(
      this.getGeo('cleanStandSignGeo', () => new THREE.PlaneGeometry(0.82, 0.28)),
      this.mat({ map: signTex, roughness: 0.4 })
    );
    signFace.position.set(0, 1.48, -0.135);
    group.add(signFace);

    // Yellow mop bucket on the left front corner of tray
    const bucket = new THREE.Mesh(
      this.getGeo('cleanBucketGeo', () => new THREE.CylinderGeometry(0.145, 0.115, 0.24, 14)),
      bucketMat
    );
    bucket.position.set(-0.22, 0.17, 0.08);
    bucket.castShadow = true;
    group.add(bucket);

    const bucketWater = new THREE.Mesh(
      this.getGeo('cleanBucketWaterGeo', () => new THREE.CylinderGeometry(0.125, 0.125, 0.02, 12)),
      waterMat
    );
    bucketWater.position.set(-0.22, 0.26, 0.08);
    group.add(bucketWater);

    // Docked Mop (left slot) & Broom (right slot)
    const mopSlotGroup = new THREE.Group();
    mopSlotGroup.position.set(-0.2, 0.06, -0.05);
    mopSlotGroup.rotation.x = 0.06;
    mopSlotGroup.add(this.createCleaningToolModel('mop'));
    group.add(mopSlotGroup);

    const broomSlotGroup = new THREE.Group();
    broomSlotGroup.position.set(0.2, 0.06, -0.05);
    broomSlotGroup.rotation.x = 0.06;
    broomSlotGroup.add(this.createCleaningToolModel('broom'));
    group.add(broomSlotGroup);

    // Invisible generous hitboxes for Mop & Broom slots
    const hitGeo = this.getGeo('cleanSlotHitGeo', () => new THREE.BoxGeometry(0.42, 1.38, 0.48));
    const hiddenMat = this.getHiddenHitMat();

    const mopHitMesh = new THREE.Mesh(hitGeo, hiddenMat);
    mopHitMesh.position.set(-0.21, 0.72, 0.02);
    mopHitMesh.userData = { interactType: 'cleaning_stand_mop', cleaningTool: 'mop' };
    group.add(mopHitMesh);

    const broomHitMesh = new THREE.Mesh(hitGeo, hiddenMat);
    broomHitMesh.position.set(0.21, 0.72, 0.02);
    broomHitMesh.userData = { interactType: 'cleaning_stand_broom', cleaningTool: 'broom' };
    group.add(broomHitMesh);

    return {
      group,
      mopSlotGroup,
      broomSlotGroup,
      mopHitMesh,
      broomHitMesh,
    };
  }

  public createDirtSpotMesh(
    kind: DirtSpotKind,
    dirtId: string
  ): { group: THREE.Group; hitMesh: THREE.Mesh } {
    const group = new THREE.Group();

    if (kind === 'spill') {
      const puddleMat = this.getMat('dirtSpillMat', () =>
        this.mat({
          color: 0x5c3a1e,
          roughness: 0.16,
          metalness: 0.1,
          transparent: true,
          opacity: 0.88,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
      );
      const puddleHighlightMat = this.getMat('dirtSpillGlossMat', () =>
        this.mat({
          color: 0x854d0e,
          roughness: 0.12,
          transparent: true,
          opacity: 0.65,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        })
      );

      const mainBlob = new THREE.Mesh(
        this.getGeo('dirtSpillMainGeo', () => new THREE.CylinderGeometry(0.32, 0.34, 0.008, 14)),
        puddleMat
      );
      mainBlob.position.y = 0.006;
      mainBlob.scale.set(1.15, 1, 0.88);
      group.add(mainBlob);

      const sideBlob = new THREE.Mesh(
        this.getGeo('dirtSpillSideGeo', () => new THREE.CylinderGeometry(0.18, 0.19, 0.007, 12)),
        puddleHighlightMat
      );
      sideBlob.position.set(0.18, 0.007, 0.12);
      sideBlob.scale.set(1.1, 1, 0.82);
      group.add(sideBlob);

      const dropGeo = this.getGeo('dirtSpillDropGeo', () =>
        new THREE.CylinderGeometry(0.055, 0.06, 0.006, 8)
      );
      [
        [-0.28, -0.18],
        [-0.14, 0.27],
        [0.32, -0.09],
      ].forEach(([dx, dz]) => {
        const drop = new THREE.Mesh(dropGeo, puddleMat);
        drop.position.set(dx, 0.005, dz);
        group.add(drop);
      });
    } else {
      const paperMat = this.getMat('dirtTrashPaperMat', () =>
        this.mat({ color: 0xf1f5f9, roughness: 0.9 })
      );
      const kraftMat = this.getMat('dirtTrashKraftMat', () =>
        this.mat({ color: 0xb48a5a, roughness: 0.92 })
      );
      const cupMat = this.getMat('dirtTrashCupMat', () =>
        this.mat({ color: 0xef4444, roughness: 0.55 })
      );
      const leafMat = this.getMat('dirtTrashLeafMat', () =>
        this.mat({ color: 0x713f12, roughness: 0.92 })
      );

      const paperGeo = this.getGeo('dirtPaperCrumpleGeo', () => new THREE.DodecahedronGeometry(0.065, 0));
      const p1 = new THREE.Mesh(paperGeo, paperMat);
      p1.position.set(-0.14, 0.05, 0.08);
      p1.scale.set(1.2, 0.72, 0.95);
      p1.rotation.set(0.4, 0.8, 0.2);
      group.add(p1);

      const p2 = new THREE.Mesh(paperGeo, kraftMat);
      p2.position.set(0.16, 0.042, -0.11);
      p2.scale.set(0.95, 0.65, 1.15);
      p2.rotation.set(-0.3, 1.4, 0.5);
      group.add(p2);

      const cup = new THREE.Mesh(
        this.getGeo('dirtCupGeo', () => new THREE.CylinderGeometry(0.048, 0.036, 0.13, 10)),
        cupMat
      );
      cup.position.set(0.03, 0.042, 0.14);
      cup.rotation.set(Math.PI / 2 - 0.08, 0.4, 0.9);
      cup.scale.set(1.15, 1, 0.72);
      group.add(cup);

      const flakeGeo = this.getGeo('dirtFlakeGeo', () => new THREE.BoxGeometry(0.09, 0.012, 0.05));
      [
        [-0.04, -0.15, 0.3],
        [0.21, 0.1, 1.1],
        [-0.22, -0.05, -0.7],
      ].forEach(([fx, fz, rot]) => {
        const flake = new THREE.Mesh(flakeGeo, leafMat);
        flake.position.set(fx, 0.01, fz);
        flake.rotation.y = rot;
        group.add(flake);
      });
    }

    const hitMesh = new THREE.Mesh(
      this.getGeo('dirtSpotHitGeo', () => new THREE.CylinderGeometry(0.46, 0.46, 0.28, 10)),
      this.getHiddenHitMat()
    );
    hitMesh.position.y = 0.14;
    hitMesh.userData = {
      interactType: 'dirt_spot',
      dirtId,
      dirtKind: kind,
    };
    group.add(hitMesh);

    return { group, hitMesh };
  }

  public createCleaningStaffModel(staffName: string, vestColorHex: string): RemotePlayerMeshParts {
    const group = new THREE.Group();
    const skinMat = this.getMat('custSkin', () =>
      this.mat({ color: 0xf1c27d, roughness: 0.65 })
    );
    const shirtMat = this.getMat('cleanStaffBaseShirt', () =>
      this.mat({ color: 0xf8fafc, roughness: 0.7 })
    );
    const vestMat = this.getMat(`cleanStaffVest:${vestColorHex}`, () =>
      this.mat({ color: new THREE.Color(vestColorHex), roughness: 0.6 })
    );
    const stripeMat = this.getMat('cleanStaffStripe', () =>
      this.mat({ color: 0x99f6e4, roughness: 0.38 })
    );
    const pantsMat = this.getMat('custPants', () =>
      this.mat({ color: 0x1e293b, roughness: 0.8 })
    );
    const shoeMat = this.getMat('custShoe', () =>
      this.mat({ color: 0x18181b, roughness: 0.6 })
    );

    const legGeo = this.getGeo('custLegGeo', () => new THREE.BoxGeometry(0.16, 0.64, 0.16));
    const shoeGeo = this.getGeo('custShoeGeo', () => new THREE.BoxGeometry(0.17, 0.1, 0.23));
    const makeLeg = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 0.72, 0);
      const legMesh = new THREE.Mesh(legGeo, pantsMat);
      legMesh.position.y = -0.32;
      legMesh.updateMatrix();
      legMesh.matrixAutoUpdate = false;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.67, 0.03);
      shoe.updateMatrix();
      shoe.matrixAutoUpdate = false;
      pivot.add(shoe);
      return pivot;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);
    group.add(leftLeg, rightLeg);

    const torso = new THREE.Mesh(
      this.getGeo('custTorsoGeo', () => new THREE.BoxGeometry(0.42, 0.56, 0.24)),
      shirtMat
    );
    torso.position.y = 1.0;
    torso.castShadow = true;
    torso.updateMatrix();
    torso.matrixAutoUpdate = false;
    group.add(torso);

    const vest = new THREE.Mesh(
      this.getGeo('staffVestGeo', () => new THREE.BoxGeometry(0.44, 0.46, 0.26)),
      vestMat
    );
    vest.position.set(0, 0.99, 0);
    vest.updateMatrix();
    vest.matrixAutoUpdate = false;
    group.add(vest);

    const stripe = new THREE.Mesh(
      this.getGeo('staffStripeGeo', () => new THREE.BoxGeometry(0.45, 0.06, 0.27)),
      stripeMat
    );
    stripe.position.set(0, 0.9, 0);
    stripe.updateMatrix();
    stripe.matrixAutoUpdate = false;
    group.add(stripe);

    const sleeveGeo = this.getGeo('custSleeveGeo', () => new THREE.BoxGeometry(0.13, 0.22, 0.14));
    const forearmGeo = this.getGeo('custForearmGeo', () => new THREE.BoxGeometry(0.11, 0.28, 0.11));
    const makeArm = (xOffset: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(xOffset, 1.22, 0);
      const sleeve = new THREE.Mesh(sleeveGeo, vestMat);
      sleeve.position.y = -0.11;
      sleeve.updateMatrix();
      sleeve.matrixAutoUpdate = false;
      pivot.add(sleeve);
      const forearm = new THREE.Mesh(forearmGeo, skinMat);
      forearm.position.y = -0.34;
      forearm.updateMatrix();
      forearm.matrixAutoUpdate = false;
      pivot.add(forearm);
      return pivot;
    };

    const leftArm = makeArm(-0.29);
    const rightArm = makeArm(0.29);
    group.add(leftArm, rightArm);

    const head = new THREE.Mesh(
      this.getGeo('custHeadGeo', () => new THREE.BoxGeometry(0.28, 0.28, 0.28)),
      skinMat
    );
    head.position.y = 1.44;
    head.updateMatrix();
    head.matrixAutoUpdate = false;
    group.add(head);

    const capCrown = new THREE.Mesh(
      this.getGeo('coopCapGeo', () => new THREE.BoxGeometry(0.3, 0.11, 0.3)),
      vestMat
    );
    capCrown.position.set(0, 1.58, 0);
    capCrown.updateMatrix();
    capCrown.matrixAutoUpdate = false;
    const capBrim = new THREE.Mesh(
      this.getGeo('coopCapBrimGeo', () => new THREE.BoxGeometry(0.28, 0.035, 0.14)),
      pantsMat
    );
    capBrim.position.set(0, 1.54, 0.18);
    capBrim.updateMatrix();
    capBrim.matrixAutoUpdate = false;
    group.add(capCrown, capBrim);

    const remoteEyesGeo = this.getGeo('remoteEyesMergedGeo', () =>
      this.mergePartGeos([
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [-0.06, 1.44, 0.142] },
        { geo: new THREE.BoxGeometry(0.04, 0.04, 0.02), pos: [0.06, 1.44, 0.142] },
      ])
    );
    const remoteEyesMesh = new THREE.Mesh(remoteEyesGeo, shoeMat);
    remoteEyesMesh.matrixAutoUpdate = false;
    group.add(remoteEyesMesh);

    const heldBoxGroup = new THREE.Group();
    heldBoxGroup.position.set(0, 0.92, 0.38);
    heldBoxGroup.updateMatrix();
    heldBoxGroup.matrixAutoUpdate = false;
    group.add(heldBoxGroup);

    const heldToolGroup = new THREE.Group();
    heldToolGroup.position.set(0, -0.44, 0.06);
    heldToolGroup.rotation.set(0.55, 0, -0.08);
    rightArm.add(heldToolGroup);

    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(12, 10, 9, 0.86)';
      ctx.beginPath();
      ctx.roundRect(10, 8, canvas.width - 20, canvas.height - 16, 18);
      ctx.fill();
      ctx.strokeStyle = vestColorHex;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ccfbf1';
      ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`KEBERSIHAN · ${staffName.slice(0, 9)}`, canvas.width / 2, canvas.height / 2 + 1);
    }
    const nametagTexture = new THREE.CanvasTexture(canvas);
    nametagTexture.colorSpace = THREE.SRGBColorSpace;
    const nametagSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: nametagTexture, transparent: true, depthWrite: false })
    );
    nametagSprite.position.set(0, 1.94, 0);
    nametagSprite.scale.set(1.26, 0.26, 1);
    group.add(nametagSprite);

    const staffShadow = this.createContactShadow(0.65, 0.65, 0.35);
    staffShadow.updateMatrix();
    staffShadow.matrixAutoUpdate = false;
    group.add(staffShadow);

    return {
      group,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      heldBoxGroup,
      heldToolGroup,
      nametagSprite,
      nametagTexture,
    };
  }
}

