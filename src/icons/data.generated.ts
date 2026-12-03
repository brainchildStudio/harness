// scripts/clay-snapshot.ts 가 만든 파일이에요. 직접 고치지 않아요. 다시 만들기: pnpm clay:snapshot
export const CLAY = {
  "rules": [
    {
      "id": "icon/palette-role",
      "title": "색은 역할로만",
      "summary": "아이콘 정의의 색은 primary, secondary, neutral, white 역할과 soft, base, deep 톤으로만 적어요. hex 값을 직접 적지 않아요. 재질은 material: \"accent\" 하나만 있고, 값어치 있는 부품에만 써요."
    },
    {
      "id": "icon/shape",
      "title": "도형은 여섯 가지, 크기는 양수",
      "summary": "도형은 sphere, capsule, roundbox, cylinder, torus, glyph 만 써요. 크기 값은 도형마다 정해진 개수의 양수예요. glyph 는 글자, 고딕 글꼴, 굵기 400~900, 둥글기 0~1 을 함께 적어요."
    },
    {
      "id": "icon/part-count",
      "title": "부품은 적게",
      "summary": "한 아이콘은 부품 2개 이상 14개 이하예요. 장식을 늘리지 않고 큰 덩어리 몇 개로 읽히게 해요."
    },
    {
      "id": "icon/palette-render",
      "title": "렌더 색은 팔레트 안",
      "summary": "렌더 결과의 주요 색은 3D 토큰 팔레트의 색상각 안이어야 해요. 채도가 낮은 색(중성, 흰색)은 통과해요."
    },
    {
      "id": "icon/silhouette",
      "title": "작게 줄여도 모양이 읽혀요",
      "summary": "32px 로 줄인 알파 마스크가 화면의 22% 이상을 채우고, 볼록한 정도가 0.55 이상이며, 덩어리가 셋 이하예요."
    },
    {
      "id": "icon/loop-seam",
      "title": "처음과 끝이 이어져요",
      "summary": "움직임의 마지막 프레임과 첫 프레임의 차이가 프레임 사이 차이(상위 25% 경계)의 2.5배를 넘지 않아요."
    },
    {
      "id": "icon/frames",
      "title": "프레임 수와 길이",
      "summary": "움직임은 1~2초, 24~30fps, 프레임 24~60장이에요. 소리는 넣지 않아요."
    },
    {
      "id": "icon/file-size",
      "title": "파일 크기 상한",
      "summary": "정지 PNG 는 250KB, 움직이는 WebP 는 180KB, WebM 은 120KB 이하예요."
    }
  ],
  "threshold": {
    "iou": 0.85,
    "colorDist": 0.08
  },
  "tokens": {
    "personal": {
      "clay": {
        "preset": "personal",
        "finish": "clay",
        "palette": {
          "primary": {
            "soft": "#acdfbf",
            "base": "#53bd83",
            "deep": "#009258"
          },
          "secondary": {
            "soft": "#f0c0e2",
            "base": "#d883c2",
            "deep": "#ad5698"
          },
          "neutral": {
            "soft": "#dedede",
            "base": "#c4c4c4",
            "deep": "#a4a4a4"
          },
          "white": {
            "soft": "#fdfdfd",
            "base": "#f4f4f4",
            "deep": "#ebebeb"
          }
        },
        "material": {
          "roughness": 0.82,
          "specular": 0.28,
          "sheen": 0.35,
          "subsurface": 0.12,
          "bump": 0.05,
          "coat": 0,
          "transmission": 0,
          "ior": 1.45,
          "iridescence": 0
        },
        "accentMaterial": {
          "metallic": 0,
          "roughness": 0.82,
          "coat": 0,
          "iridescence": 0
        },
        "light": {
          "key": {
            "azimuth": -38,
            "elevation": 48,
            "energy": 520,
            "size": 7,
            "tint": "#f4f4f4"
          },
          "fill": {
            "azimuth": 52,
            "elevation": 18,
            "energy": 150,
            "size": 8,
            "tint": "#ebebeb"
          },
          "rim": {
            "azimuth": 160,
            "elevation": 40,
            "energy": 220,
            "size": 5,
            "tint": "#ffffff"
          },
          "ambient": 0.5,
          "exposure": -0.4,
          "shadow": {
            "softness": 0.6,
            "strength": 0.28
          }
        },
        "camera": {
          "azimuth": -16,
          "elevation": 13,
          "lens": 90,
          "fit": 0.7
        },
        "shape": {
          "bevel": 0.24,
          "subdivision": 2
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      },
      "gloss": {
        "preset": "personal",
        "finish": "gloss",
        "palette": {
          "primary": {
            "soft": "#9fecbd",
            "base": "#00c377",
            "deep": "#008b53"
          },
          "secondary": {
            "soft": "#ffc1ed",
            "base": "#e973cd",
            "deep": "#b53b9c"
          },
          "neutral": {
            "soft": "#dedede",
            "base": "#c4c4c4",
            "deep": "#a4a4a4"
          },
          "white": {
            "soft": "#fdfdfd",
            "base": "#f4f4f4",
            "deep": "#ebebeb"
          }
        },
        "material": {
          "roughness": 0.28,
          "specular": 0.55,
          "sheen": 0.1,
          "subsurface": 0.1,
          "bump": 0,
          "coat": 0.6,
          "transmission": 0,
          "ior": 1.45,
          "iridescence": 0
        },
        "accentMaterial": {
          "metallic": 0.85,
          "roughness": 0.18,
          "coat": 1,
          "iridescence": 0.35
        },
        "light": {
          "key": {
            "azimuth": -35,
            "elevation": 52,
            "energy": 480,
            "size": 10,
            "tint": "#ffffff"
          },
          "fill": {
            "azimuth": 50,
            "elevation": 20,
            "energy": 190,
            "size": 10,
            "tint": "#f4f4f4"
          },
          "rim": {
            "azimuth": 150,
            "elevation": 38,
            "energy": 130,
            "size": 6,
            "tint": "#ffffff"
          },
          "ambient": 0.7,
          "exposure": 0,
          "shadow": {
            "softness": 1,
            "strength": 0.05
          }
        },
        "camera": {
          "azimuth": -4,
          "elevation": 8,
          "lens": 100,
          "fit": 0.72
        },
        "shape": {
          "bevel": 0.32,
          "subdivision": 3
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      },
      "glass": {
        "preset": "personal",
        "finish": "glass",
        "palette": {
          "primary": {
            "soft": "#cef3db",
            "base": "#76d59f",
            "deep": "#0da666"
          },
          "secondary": {
            "soft": "#ffdcf4",
            "base": "#ef9fda",
            "deep": "#c464ad"
          },
          "neutral": {
            "soft": "#dedede",
            "base": "#c4c4c4",
            "deep": "#a4a4a4"
          },
          "white": {
            "soft": "#fdfdfd",
            "base": "#f4f4f4",
            "deep": "#ebebeb"
          }
        },
        "material": {
          "roughness": 0.06,
          "specular": 0.8,
          "sheen": 0,
          "subsurface": 0,
          "bump": 0,
          "coat": 0,
          "transmission": 0.9,
          "ior": 1.45,
          "iridescence": 0.45
        },
        "accentMaterial": {
          "metallic": 0.85,
          "roughness": 0.18,
          "coat": 1,
          "iridescence": 0.35
        },
        "light": {
          "key": {
            "azimuth": -30,
            "elevation": 55,
            "energy": 420,
            "size": 12,
            "tint": "#ffffff"
          },
          "fill": {
            "azimuth": 50,
            "elevation": 18,
            "energy": 200,
            "size": 12,
            "tint": "#f4f4f4"
          },
          "rim": {
            "azimuth": 150,
            "elevation": 30,
            "energy": 320,
            "size": 8,
            "tint": "#ffffff"
          },
          "ambient": 0.85,
          "exposure": 0,
          "shadow": {
            "softness": 1,
            "strength": 0.04
          }
        },
        "camera": {
          "azimuth": 0,
          "elevation": 3,
          "lens": 100,
          "fit": 0.72
        },
        "shape": {
          "bevel": 0.34,
          "subdivision": 3
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      }
    },
    "blue": {
      "clay": {
        "preset": "blue",
        "finish": "clay",
        "palette": {
          "primary": {
            "soft": "#b9d2ff",
            "base": "#79a3f6",
            "deep": "#4d77cc"
          },
          "secondary": {
            "soft": "#e8ce9d",
            "base": "#cc9c33",
            "deep": "#9c7200"
          },
          "neutral": {
            "soft": "#d7dfe9",
            "base": "#bdc5cf",
            "deep": "#9ea5af"
          },
          "white": {
            "soft": "#fcfdff",
            "base": "#eef5ff",
            "deep": "#e4ecf6"
          }
        },
        "material": {
          "roughness": 0.82,
          "specular": 0.28,
          "sheen": 0.35,
          "subsurface": 0.12,
          "bump": 0.05,
          "coat": 0,
          "transmission": 0,
          "ior": 1.45,
          "iridescence": 0
        },
        "accentMaterial": {
          "metallic": 0,
          "roughness": 0.82,
          "coat": 0,
          "iridescence": 0
        },
        "light": {
          "key": {
            "azimuth": -38,
            "elevation": 48,
            "energy": 520,
            "size": 7,
            "tint": "#eef5ff"
          },
          "fill": {
            "azimuth": 52,
            "elevation": 18,
            "energy": 150,
            "size": 8,
            "tint": "#e4ecf6"
          },
          "rim": {
            "azimuth": 160,
            "elevation": 40,
            "energy": 220,
            "size": 5,
            "tint": "#ffffff"
          },
          "ambient": 0.5,
          "exposure": -0.4,
          "shadow": {
            "softness": 0.6,
            "strength": 0.28
          }
        },
        "camera": {
          "azimuth": -16,
          "elevation": 13,
          "lens": 90,
          "fit": 0.7
        },
        "shape": {
          "bevel": 0.29,
          "subdivision": 2
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      },
      "gloss": {
        "preset": "blue",
        "finish": "gloss",
        "palette": {
          "primary": {
            "soft": "#c3d8ff",
            "base": "#73a2ff",
            "deep": "#346be2"
          },
          "secondary": {
            "soft": "#f8d28a",
            "base": "#d19a00",
            "deep": "#956d00"
          },
          "neutral": {
            "soft": "#d7dfe9",
            "base": "#bdc5cf",
            "deep": "#9ea5af"
          },
          "white": {
            "soft": "#fcfdff",
            "base": "#eef5ff",
            "deep": "#e4ecf6"
          }
        },
        "material": {
          "roughness": 0.28,
          "specular": 0.55,
          "sheen": 0.1,
          "subsurface": 0.1,
          "bump": 0,
          "coat": 0.6,
          "transmission": 0,
          "ior": 1.45,
          "iridescence": 0
        },
        "accentMaterial": {
          "metallic": 0.85,
          "roughness": 0.18,
          "coat": 1,
          "iridescence": 0.35
        },
        "light": {
          "key": {
            "azimuth": -35,
            "elevation": 52,
            "energy": 480,
            "size": 10,
            "tint": "#ffffff"
          },
          "fill": {
            "azimuth": 50,
            "elevation": 20,
            "energy": 190,
            "size": 10,
            "tint": "#eef5ff"
          },
          "rim": {
            "azimuth": 150,
            "elevation": 38,
            "energy": 130,
            "size": 6,
            "tint": "#ffffff"
          },
          "ambient": 0.7,
          "exposure": 0,
          "shadow": {
            "softness": 1,
            "strength": 0.05
          }
        },
        "camera": {
          "azimuth": -4,
          "elevation": 8,
          "lens": 100,
          "fit": 0.72
        },
        "shape": {
          "bevel": 0.37,
          "subdivision": 3
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      },
      "glass": {
        "preset": "blue",
        "finish": "glass",
        "palette": {
          "primary": {
            "soft": "#dce8ff",
            "base": "#9cbeff",
            "deep": "#5a89e6"
          },
          "secondary": {
            "soft": "#f8e6c3",
            "base": "#e3b65c",
            "deep": "#b38300"
          },
          "neutral": {
            "soft": "#d7dfe9",
            "base": "#bdc5cf",
            "deep": "#9ea5af"
          },
          "white": {
            "soft": "#fcfdff",
            "base": "#eef5ff",
            "deep": "#e4ecf6"
          }
        },
        "material": {
          "roughness": 0.06,
          "specular": 0.8,
          "sheen": 0,
          "subsurface": 0,
          "bump": 0,
          "coat": 0,
          "transmission": 0.9,
          "ior": 1.45,
          "iridescence": 0.45
        },
        "accentMaterial": {
          "metallic": 0.85,
          "roughness": 0.18,
          "coat": 1,
          "iridescence": 0.35
        },
        "light": {
          "key": {
            "azimuth": -30,
            "elevation": 55,
            "energy": 420,
            "size": 12,
            "tint": "#ffffff"
          },
          "fill": {
            "azimuth": 50,
            "elevation": 18,
            "energy": 200,
            "size": 12,
            "tint": "#eef5ff"
          },
          "rim": {
            "azimuth": 150,
            "elevation": 30,
            "energy": 320,
            "size": 8,
            "tint": "#ffffff"
          },
          "ambient": 0.85,
          "exposure": 0,
          "shadow": {
            "softness": 1,
            "strength": 0.04
          }
        },
        "camera": {
          "azimuth": 0,
          "elevation": 3,
          "lens": 100,
          "fit": 0.72
        },
        "shape": {
          "bevel": 0.39,
          "subdivision": 3
        },
        "motion": {
          "squash": 0.11,
          "hop": 0.14,
          "wiggle": 4.9,
          "breathe": 0.025,
          "fps": 24,
          "frames": 36
        },
        "render": {
          "still": 512,
          "anim": 256
        }
      }
    }
  },
  "compare": [
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.731,
      "colorDist": 0.042,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.913,
      "colorDist": 0.03,
      "pass": true,
      "note": "Cycles 그림자 바닥",
      "iteration": 2
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.811,
      "colorDist": 0.031,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.829,
      "colorDist": 0.052,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.779,
      "colorDist": 0.053,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.852,
      "colorDist": 0.033,
      "pass": true,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.51,
      "colorDist": 0.051,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.795,
      "colorDist": 0.046,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.828,
      "colorDist": 0.033,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.433,
      "colorDist": 0.032,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.952,
      "colorDist": 0.044,
      "pass": true,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.832,
      "colorDist": 0.051,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.772,
      "colorDist": 0.058,
      "pass": false,
      "note": "",
      "iteration": 1
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.811,
      "colorDist": 0.031,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.829,
      "colorDist": 0.052,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.779,
      "colorDist": 0.053,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.913,
      "colorDist": 0.03,
      "pass": true,
      "note": "기준선 재측정",
      "iteration": 3
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.852,
      "colorDist": 0.033,
      "pass": true,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.51,
      "colorDist": 0.051,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.795,
      "colorDist": 0.046,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.828,
      "colorDist": 0.033,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.433,
      "colorDist": 0.032,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.952,
      "colorDist": 0.044,
      "pass": true,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.832,
      "colorDist": 0.051,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.772,
      "colorDist": 0.058,
      "pass": false,
      "note": "기준선 재측정",
      "iteration": 2
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.832,
      "colorDist": 0.034,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.812,
      "colorDist": 0.051,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.784,
      "colorDist": 0.053,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.888,
      "colorDist": 0.029,
      "pass": true,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 4
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.867,
      "colorDist": 0.035,
      "pass": true,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.707,
      "colorDist": 0.054,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.793,
      "colorDist": 0.046,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.816,
      "colorDist": 0.032,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.887,
      "colorDist": 0.015,
      "pass": true,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.925,
      "colorDist": 0.045,
      "pass": true,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.826,
      "colorDist": 0.05,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.754,
      "colorDist": 0.055,
      "pass": false,
      "note": "기준선: 기준 그림 배경 판정 215→238(밝은 몸통이 배경으로 새던 것)",
      "iteration": 3
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.832,
      "colorDist": 0.034,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.812,
      "colorDist": 0.051,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.784,
      "colorDist": 0.053,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.888,
      "colorDist": 0.029,
      "pass": true,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 5
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.868,
      "colorDist": 0.035,
      "pass": true,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.707,
      "colorDist": 0.054,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.89,
      "colorDist": 0.046,
      "pass": true,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.816,
      "colorDist": 0.032,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.887,
      "colorDist": 0.015,
      "pass": true,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.925,
      "colorDist": 0.045,
      "pass": true,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.826,
      "colorDist": 0.05,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.754,
      "colorDist": 0.055,
      "pass": false,
      "note": "기준선: 안쪽 구멍 채움 추가",
      "iteration": 4
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.826,
      "colorDist": 0.036,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.849,
      "colorDist": 0.052,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.769,
      "colorDist": 0.052,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.731,
      "colorDist": 0.052,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.8,
      "colorDist": 0.032,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.756,
      "colorDist": 0.052,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.79,
      "colorDist": 0.056,
      "pass": false,
      "note": "1차 정정",
      "iteration": 5
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.864,
      "colorDist": 0.031,
      "pass": true,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.822,
      "colorDist": 0.053,
      "pass": false,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.741,
      "colorDist": 0.035,
      "pass": false,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.824,
      "colorDist": 0.03,
      "pass": false,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.737,
      "colorDist": 0.038,
      "pass": false,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.877,
      "colorDist": 0.056,
      "pass": true,
      "note": "2차 정정",
      "iteration": 6
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.862,
      "colorDist": 0.058,
      "pass": true,
      "note": "3차 정정",
      "iteration": 6
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.852,
      "colorDist": 0.053,
      "pass": true,
      "note": "3차 정정",
      "iteration": 7
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.807,
      "colorDist": 0.055,
      "pass": false,
      "note": "3차 정정",
      "iteration": 7
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.827,
      "colorDist": 0.03,
      "pass": false,
      "note": "3차 정정",
      "iteration": 7
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.781,
      "colorDist": 0.052,
      "pass": false,
      "note": "3차 정정",
      "iteration": 7
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.852,
      "colorDist": 0.055,
      "pass": true,
      "note": "4차 정정",
      "iteration": 8
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.839,
      "colorDist": 0.03,
      "pass": false,
      "note": "4차 정정",
      "iteration": 8
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.806,
      "colorDist": 0.052,
      "pass": false,
      "note": "4차 정정",
      "iteration": 8
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.888,
      "colorDist": 0.029,
      "pass": true,
      "note": "최종 확인",
      "iteration": 6
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.868,
      "colorDist": 0.035,
      "pass": true,
      "note": "최종 확인",
      "iteration": 5
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.925,
      "colorDist": 0.045,
      "pass": true,
      "note": "최종 확인",
      "iteration": 5
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.89,
      "colorDist": 0.046,
      "pass": true,
      "note": "최종 확인",
      "iteration": 5
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.887,
      "colorDist": 0.015,
      "pass": true,
      "note": "최종 확인",
      "iteration": 5
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.866,
      "colorDist": 0.037,
      "pass": true,
      "note": "눈 기준 1차",
      "iteration": 9
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.866,
      "colorDist": 0.048,
      "pass": true,
      "note": "눈 기준 1차",
      "iteration": 9
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.806,
      "colorDist": 0.033,
      "pass": false,
      "note": "눈 기준 1차",
      "iteration": 9
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.891,
      "colorDist": 0.032,
      "pass": true,
      "note": "눈 기준 1차",
      "iteration": 6
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.849,
      "colorDist": 0.037,
      "pass": false,
      "note": "눈 기준 2차",
      "iteration": 10
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.823,
      "colorDist": 0.033,
      "pass": false,
      "note": "눈 기준 2차",
      "iteration": 10
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.827,
      "colorDist": 0.037,
      "pass": false,
      "note": "눈 기준 3차",
      "iteration": 11
    },
    {
      "icon": "home",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.849,
      "colorDist": 0.037,
      "pass": false,
      "note": "눈 기준 4차(되돌림)",
      "iteration": 12
    },
    {
      "icon": "bell",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.864,
      "colorDist": 0.035,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 7
    },
    {
      "icon": "card",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.862,
      "colorDist": 0.049,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 7
    },
    {
      "icon": "chart",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.852,
      "colorDist": 0.044,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 8
    },
    {
      "icon": "coin",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.888,
      "colorDist": 0.023,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 7
    },
    {
      "icon": "gift",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.868,
      "colorDist": 0.026,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 6
    },
    {
      "icon": "lock",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.89,
      "colorDist": 0.032,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 6
    },
    {
      "icon": "piggy",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.866,
      "colorDist": 0.048,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 10
    },
    {
      "icon": "receipt",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.891,
      "colorDist": 0.032,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 7
    },
    {
      "icon": "send",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.925,
      "colorDist": 0.039,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 6
    },
    {
      "icon": "shield",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.823,
      "colorDist": 0.033,
      "pass": false,
      "note": "노출 -0.4 확인",
      "iteration": 11
    },
    {
      "icon": "wallet",
      "preset": "personal",
      "finish": "clay",
      "iou": 0.877,
      "colorDist": 0.044,
      "pass": true,
      "note": "노출 -0.4 확인",
      "iteration": 7
    }
  ],
  "icons": [
    {
      "id": "bell",
      "name": "알림 종",
      "group": "finance",
      "motion": "wiggle",
      "parts": 5,
      "accent": false,
      "roles": [
        "secondary",
        "neutral"
      ],
      "shapes": [
        "sphere",
        "torus"
      ],
      "code": "{\n \"id\": \"bell\",\n \"name\": \"알림 종\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 1.4 ], \"size\": [ 0.66, 0.66, 0.9 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 1 ], \"size\": [ 0.85, 0.85, 0.45 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"torus\", \"pos\": [ 0, 0, 0.75 ], \"size\": [ 0.8, 0.17 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 0.3 ], \"size\": [ 0.3, 0.3, 0.3 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 2.25 ], \"size\": [ 0.2, 0.2, 0.2 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "wiggle"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 320KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 5,
              "coverage32": 0.29,
              "solidity": 0.91,
              "components": 1,
              "colors": "#f499db:0.54 #000000:0.11 #db8ac5:0.11 #c56aac:0.18",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.22,
              "stepP75": 0.81,
              "stillBytes": 182561,
              "webpBytes": 320464,
              "webmBytes": 24045
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "card",
      "name": "카드",
      "group": "finance",
      "motion": "wiggle",
      "parts": 3,
      "accent": false,
      "roles": [
        "primary",
        "white"
      ],
      "shapes": [
        "roundbox"
      ],
      "code": "{\n \"id\": \"card\",\n \"name\": \"카드\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0 ], \"size\": [ 2.2, 0.4, 1.62 ], \"rot\": [ 0, -7, 8 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.03, -0.24, 0.4 ], \"size\": [ 2.22, 0.1, 0.4 ], \"rot\": [ 0, -7, 8 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.7, -0.24, -0.38 ], \"size\": [ 0.44, 0.08, 0.3 ], \"rot\": [ 0, -7, 8 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "wiggle"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 275KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 3,
              "coverage32": 0.25,
              "solidity": 0.94,
              "components": 1,
              "colors": "#5ec58a:0.64 #2da168:0.29",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.76,
              "stepP75": 0.81,
              "stillBytes": 165846,
              "webpBytes": 275414,
              "webmBytes": 17659
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "chart",
      "name": "차트 막대",
      "group": "finance",
      "motion": "bounce",
      "parts": 4,
      "accent": false,
      "roles": [
        "neutral",
        "primary",
        "secondary"
      ],
      "shapes": [
        "roundbox"
      ],
      "code": "{\n \"id\": \"chart\",\n \"name\": \"차트 막대\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.15 ], \"size\": [ 2.5, 1.2, 0.3 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.74, 0, 0.675 ], \"size\": [ 0.7, 0.85, 0.9 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1 ], \"size\": [ 0.7, 0.85, 1.55 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.74, 0, 1.3 ], \"size\": [ 0.7, 0.85, 2.2 ], \"color\": \"secondary\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "bounce"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 356KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 4,
              "coverage32": 0.28,
              "solidity": 0.77,
              "components": 1,
              "colors": "#d7d7d6:0.24 #62c88d:0.3 #eb92d2:0.25 #b7b9b8:0.06",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.4,
              "stepP75": 2.05,
              "stillBytes": 197020,
              "webpBytes": 355526,
              "webmBytes": 37651
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "coin",
      "name": "동전",
      "group": "finance",
      "motion": "bounce",
      "parts": 6,
      "accent": true,
      "roles": [
        "secondary",
        "white"
      ],
      "shapes": [
        "cylinder",
        "capsule"
      ],
      "code": "{\n \"id\": \"coin\",\n \"name\": \"동전\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"cylinder\", \"pos\": [ 0, 0, 1 ], \"size\": [ 1, 0.4 ], \"rot\": [ 90, 0, 0 ], \"color\": \"secondary\", \"material\": \"accent\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ 0, -0.2, 1 ], \"size\": [ 0.72, 0.12 ], \"rot\": [ 90, 0, 0 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.27, -0.27, 1 ], \"size\": [ 0.06, 0.62 ], \"rot\": [ 0, -14, 0 ], \"color\": \"secondary\", \"mirrorX\": true\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.09, -0.27, 1 ], \"size\": [ 0.06, 0.62 ], \"rot\": [ 0, 14, 0 ], \"color\": \"secondary\", \"mirrorX\": true\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.27, 1.1 ], \"size\": [ 0.05, 0.78 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.27, 0.9 ], \"size\": [ 0.05, 0.78 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "bounce"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6,
              "coverage32": 0.39,
              "solidity": 0.95,
              "components": 1,
              "colors": "#fdfefe:0.37 #eb92d4:0.54",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 1.03,
              "stepP75": 2.09,
              "stillBytes": 203733,
              "webpBytes": 100314,
              "webmBytes": 17518
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "gift",
      "name": "선물",
      "group": "finance",
      "motion": "bounce",
      "parts": 6,
      "accent": true,
      "roles": [
        "primary",
        "white"
      ],
      "shapes": [
        "roundbox",
        "sphere"
      ],
      "code": "{\n \"id\": \"gift\",\n \"name\": \"선물\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.6 ], \"size\": [ 1.7, 1.7, 1.2 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.4 ], \"size\": [ 1.86, 1.86, 0.42 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.78 ], \"size\": [ 0.4, 1.74, 1.58 ], \"color\": \"white\", \"material\": \"accent\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.42 ], \"size\": [ 1.9, 0.4, 0.46 ], \"color\": \"white\", \"material\": \"accent\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.3, 0, 1.85 ], \"size\": [ 0.38, 0.14, 0.22 ], \"rot\": [ 0, -25, 0 ], \"color\": \"white\", \"material\": \"accent\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.3, 0, 1.85 ], \"size\": [ 0.38, 0.14, 0.22 ], \"rot\": [ 0, 25, 0 ], \"color\": \"white\", \"material\": \"accent\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "bounce"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 360KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 6,
              "coverage32": 0.4,
              "solidity": 0.9,
              "components": 1,
              "colors": "#fcfefe:0.22 #62c78d:0.42 #2da469:0.23 #d5e7db:0.04",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.62,
              "stepP75": 3.67,
              "stillBytes": 205741,
              "webpBytes": 360102,
              "webmBytes": 38182
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "home",
      "name": "집",
      "group": "finance",
      "motion": "bounce",
      "parts": 5,
      "accent": false,
      "roles": [
        "white",
        "secondary",
        "primary",
        "neutral"
      ],
      "shapes": [
        "roundbox",
        "cylinder"
      ],
      "code": "{\n \"id\": \"home\",\n \"name\": \"집\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.65 ], \"size\": [ 1.85, 1.5, 1.3 ], \"bevel\": 0.1, \"color\": \"white\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.5, 0, 1.5 ], \"size\": [ 1.45, 1.9, 0.5 ], \"rot\": [ 0, -40, 0 ], \"bevel\": 0.35, \"color\": \"secondary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.5, 0, 1.5 ], \"size\": [ 1.45, 1.9, 0.5 ], \"rot\": [ 0, 40, 0 ], \"bevel\": 0.35, \"color\": \"secondary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.2, -0.77, 0.4 ], \"size\": [ 0.55, 0.12, 0.8 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ -0.5, -0.77, 0.75 ], \"size\": [ 0.18, 0.08 ], \"rot\": [ 90, 0, 0 ], \"color\": \"neutral\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "bounce"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 409KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 5,
              "coverage32": 0.36,
              "solidity": 0.84,
              "components": 1,
              "colors": "#faf9fa:0.31 #fbb3e7:0.2 #62c78d:0.09 #ec93d3:0.17 #d4d4d4:0.11",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.65,
              "stepP75": 3.64,
              "stillBytes": 211468,
              "webpBytes": 409332,
              "webmBytes": 49259
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 5
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "lock",
      "name": "자물쇠",
      "group": "finance",
      "motion": "wiggle",
      "parts": 3,
      "accent": true,
      "roles": [
        "secondary",
        "neutral",
        "white"
      ],
      "shapes": [
        "roundbox",
        "torus",
        "cylinder"
      ],
      "code": "{\n \"id\": \"lock\",\n \"name\": \"자물쇠\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.6 ], \"size\": [ 1.5, 0.9, 1.2 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"torus\", \"pos\": [ 0, 0, 1.45 ], \"size\": [ 0.5, 0.17 ], \"rot\": [ 90, 0, 0 ], \"color\": \"neutral\", \"material\": \"accent\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ 0, -0.47, 0.75 ], \"size\": [ 0.14, 0.08 ], \"rot\": [ 90, 0, 0 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "wiggle"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 329KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 3,
              "coverage32": 0.31,
              "solidity": 0.94,
              "components": 1,
              "colors": "#e38dcc:0.51 #000000:0.12 #d9d6d7:0.25 #e7a7d5:0.05",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.29,
              "stepP75": 0.9,
              "stillBytes": 186344,
              "webpBytes": 328872,
              "webmBytes": 29558
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 3
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "piggy",
      "name": "돼지 저금통",
      "group": "finance",
      "motion": "bounce",
      "parts": 10,
      "accent": false,
      "roles": [
        "secondary",
        "neutral"
      ],
      "shapes": [
        "sphere",
        "capsule",
        "torus",
        "cylinder"
      ],
      "code": "{\n \"id\": \"piggy\",\n \"name\": \"돼지 저금통\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"sphere\", \"pos\": [ -0.1, 0, 1.05 ], \"size\": [ 1, 1, 1 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -1.05, 0, 0.95 ], \"size\": [ 0.42, 0.55 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.7, 0.65, 1.85 ], \"size\": [ 0.34, 0.17, 0.4 ], \"rot\": [ -35, 0, 25 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.7, -0.65, 1.85 ], \"size\": [ 0.34, 0.17, 0.4 ], \"rot\": [ 35, 0, -25 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.75, 0.45, 0.28 ], \"size\": [ 0.28, 0.5 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.75, -0.45, 0.28 ], \"size\": [ 0.28, 0.5 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.4, 0.45, 0.28 ], \"size\": [ 0.26, 0.5 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.4, -0.45, 0.28 ], \"size\": [ 0.26, 0.5 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"torus\", \"pos\": [ 1.05, 0, 1.4 ], \"size\": [ 0.17, 0.07 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ 0, 0, 1.9 ], \"size\": [ 0.38, 0.14 ], \"rot\": [ 90, 0, 0 ], \"color\": \"neutral\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "bounce"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 345KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 10,
              "coverage32": 0.35,
              "solidity": 0.85,
              "components": 1,
              "colors": "#f498dc:0.6 #da89c4:0.22 #000000:0.04 #d9cbd2:0.06 #c567ab:0.06",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.49,
              "stepP75": 2.22,
              "stillBytes": 206933,
              "webpBytes": 345162,
              "webmBytes": 38906
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 10
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 10
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 10
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 10
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 10
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "receipt",
      "name": "영수증",
      "group": "finance",
      "motion": "breathe",
      "parts": 9,
      "accent": false,
      "roles": [
        "white",
        "neutral",
        "primary"
      ],
      "shapes": [
        "roundbox",
        "sphere",
        "capsule"
      ],
      "code": "{\n \"id\": \"receipt\",\n \"name\": \"영수증\",\n \"motion\": \"breathe\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.05 ], \"size\": [ 1.4, 0.5, 2 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.52, 0, 0.1 ], \"size\": [ 0.24, 0.25, 0.22 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.17, 0, 0.1 ], \"size\": [ 0.24, 0.25, 0.22 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.17, 0, 0.1 ], \"size\": [ 0.24, 0.25, 0.22 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.52, 0, 0.1 ], \"size\": [ 0.24, 0.25, 0.22 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.3, 1.65 ], \"size\": [ 0.1, 0.95 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.05, -0.3, 1.3 ], \"size\": [ 0.1, 0.85 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.3, 0.95 ], \"size\": [ 0.1, 0.95 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.25, -0.3, 0.55 ], \"size\": [ 0.12, 0.5 ], \"rot\": [ 0, 90, 0 ], \"color\": \"primary\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "breathe"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 259KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 9,
              "coverage32": 0.3,
              "solidity": 0.96,
              "components": 1,
              "colors": "#fcfcfc:0.68 #e7e8e7:0.22 #c8c8c7:0.06",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.18,
              "stepP75": 0.71,
              "stillBytes": 165485,
              "webpBytes": 259074,
              "webmBytes": 16999
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 9
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 9
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 9
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 9
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 9
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "send",
      "name": "송금 화살표",
      "group": "finance",
      "motion": "pop",
      "parts": 4,
      "accent": false,
      "roles": [
        "primary",
        "white"
      ],
      "shapes": [
        "cylinder",
        "capsule"
      ],
      "code": "{\n \"id\": \"send\",\n \"name\": \"송금 화살표\",\n \"motion\": \"pop\",\n \"parts\": [\n  { \"shape\": \"cylinder\", \"pos\": [ 0, 0, 1 ], \"size\": [ 1, 0.45 ], \"rot\": [ 90, 0, 0 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.02, -0.38, 0.98 ], \"size\": [ 0.14, 1.05 ], \"rot\": [ 0, 45, 0 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.12, -0.38, 1.28 ], \"size\": [ 0.14, 0.62 ], \"rot\": [ 0, 90, 0 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.42, -0.38, 0.98 ], \"size\": [ 0.14, 0.62 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "pop"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 272KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 4,
              "coverage32": 0.39,
              "solidity": 0.94,
              "components": 1,
              "colors": "#65d394:0.6 #fdfefe:0.17 #59bd84:0.16",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.33,
              "stepP75": 5.15,
              "stillBytes": 205284,
              "webpBytes": 271560,
              "webmBytes": 18773
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "shield",
      "name": "방패와 체크",
      "group": "finance",
      "motion": "pop",
      "parts": 6,
      "accent": false,
      "roles": [
        "primary",
        "white"
      ],
      "shapes": [
        "roundbox",
        "capsule"
      ],
      "code": "{\n \"id\": \"shield\",\n \"name\": \"방패와 체크\",\n \"motion\": \"pop\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.6 ], \"size\": [ 1.45, 0.7, 1 ], \"bevel\": 0.9, \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1 ], \"size\": [ 1.02, 0.7, 1.02 ], \"rot\": [ 0, 45, 0 ], \"bevel\": 0.9, \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, -0.3, 1.62 ], \"size\": [ 1.05, 0.3, 0.75 ], \"bevel\": 0.9, \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, -0.3, 1.1 ], \"size\": [ 0.7, 0.3, 0.7 ], \"rot\": [ 0, 45, 0 ], \"bevel\": 0.8, \"color\": \"primary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.24, -0.5, 1.3 ], \"size\": [ 0.13, 0.4 ], \"rot\": [ 0, -45, 0 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.1, -0.5, 1.46 ], \"size\": [ 0.13, 0.72 ], \"rot\": [ 0, 45, 0 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "pop"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 274KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 6,
              "coverage32": 0.33,
              "solidity": 0.96,
              "components": 1,
              "colors": "#5dc58a:0.5 #fdfefe:0.12 #369764:0.28 #56a879:0.05",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.26,
              "stepP75": 4.84,
              "stillBytes": 207590,
              "webpBytes": 273870,
              "webmBytes": 16106
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 6
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "wallet",
      "name": "지갑",
      "group": "finance",
      "motion": "wiggle",
      "parts": 4,
      "accent": false,
      "roles": [
        "primary",
        "white"
      ],
      "shapes": [
        "roundbox",
        "sphere"
      ],
      "code": "{\n \"id\": \"wallet\",\n \"name\": \"지갑\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0.1, 0.2, 1.85 ], \"size\": [ 1.9, 0.6, 0.55 ], \"color\": \"primary\", \"tone\": \"soft\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.85 ], \"size\": [ 2, 1, 1.7 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.68, -0.55, 0.9 ], \"size\": [ 0.95, 0.34, 0.95 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.66, -0.74, 0.9 ], \"size\": [ 0.18, 0.1, 0.18 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": true,
          "blue": true
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": true,
            "motions": [
              "wiggle"
            ]
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": false,
            "errors": 1,
            "warns": 0,
            "violations": [
              {
                "ruleId": "icon/file-size",
                "severity": "error",
                "message": "webp 가 281KB 예요 (180KB 이하)",
                "how": "크기를 256px 로 줄이거나 프레임 수, 품질 값을 낮춰요."
              }
            ],
            "metrics": {
              "parts": 4,
              "coverage32": 0.36,
              "solidity": 0.94,
              "components": 1,
              "colors": "#67d698:0.56 #2d9d65:0.15 #5bba83:0.09 #c7fdda:0.1",
              "frames": 36,
              "fps": 24,
              "seconds": 1.5,
              "seam": 0.21,
              "stepP75": 0.73,
              "stillBytes": 191264,
              "webpBytes": 280838,
              "webmBytes": 20408
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count",
              "icon/palette-render",
              "icon/silhouette",
              "icon/file-size",
              "icon/loop-seam",
              "icon/frames"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 4
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "won",
      "name": "원",
      "group": "hangul",
      "motion": "pop",
      "parts": 1,
      "accent": false,
      "roles": [
        "primary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"won\",\n \"name\": \"원\",\n \"motion\": \"pop\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"원\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"primary\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": true,
          "blue": false
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "han",
      "name": "한",
      "group": "hangul",
      "motion": "bounce",
      "parts": 1,
      "accent": false,
      "roles": [
        "primary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"han\",\n \"name\": \"한\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"한\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"primary\", \"tone\": \"deep\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": true,
          "blue": false
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "giyeok",
      "name": "ㄱ",
      "group": "hangul",
      "motion": "wiggle",
      "parts": 1,
      "accent": false,
      "roles": [
        "primary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"giyeok\",\n \"name\": \"ㄱ\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"ㄱ\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"primary\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": true,
          "blue": false
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    },
    {
      "id": "don",
      "name": "돈",
      "group": "hangul",
      "motion": "breathe",
      "parts": 1,
      "accent": false,
      "roles": [
        "primary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"don\",\n \"name\": \"돈\",\n \"motion\": \"breathe\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"돈\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"primary\", \"tone\": \"deep\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": true,
          "blue": false
        },
        "glass": {
          "personal": true,
          "blue": false
        }
      },
      "rendered": {
        "clay": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "gloss": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        },
        "glass": {
          "personal": {
            "still": false,
            "motions": []
          },
          "blue": {
            "still": false,
            "motions": []
          }
        }
      },
      "lint": {
        "clay": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "gloss": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        },
        "glass": {
          "personal": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          },
          "blue": {
            "pass": true,
            "errors": 0,
            "warns": 0,
            "violations": [],
            "metrics": {
              "parts": 1
            },
            "checked": [
              "icon/palette-role",
              "icon/shape",
              "icon/part-count"
            ]
          }
        }
      }
    }
  ]
} as const;
