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
          "exposure": 0,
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
          "exposure": 0,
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
  "compare": [],
  "icons": [
    {
      "id": "bell",
      "name": "알림 종",
      "group": "finance",
      "motion": "wiggle",
      "parts": 4,
      "accent": false,
      "roles": [
        "secondary",
        "neutral"
      ],
      "shapes": [
        "sphere",
        "torus"
      ],
      "code": "{\n \"id\": \"bell\",\n \"name\": \"알림 종\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 1.15 ], \"size\": [ 0.85, 0.85, 0.95 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"torus\", \"pos\": [ 0, 0, 0.45 ], \"size\": [ 0.78, 0.14 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 0.12 ], \"size\": [ 0.25, 0.25, 0.25 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 2.15 ], \"size\": [ 0.16, 0.16, 0.16 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
      "code": "{\n \"id\": \"card\",\n \"name\": \"카드\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0 ], \"size\": [ 2.2, 0.34, 1.4 ], \"rot\": [ 0, 8, 6 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.03, -0.2, 0.34 ], \"size\": [ 2.22, 0.1, 0.36 ], \"rot\": [ 0, 8, 6 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.7, -0.2, -0.32 ], \"size\": [ 0.44, 0.08, 0.3 ], \"rot\": [ 0, 8, 6 ], \"color\": \"white\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
      "code": "{\n \"id\": \"chart\",\n \"name\": \"차트 막대\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.14 ], \"size\": [ 2.3, 1, 0.28 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.72, 0, 0.68 ], \"size\": [ 0.5, 0.6, 0.8 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.93 ], \"size\": [ 0.5, 0.6, 1.3 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.72, 0, 1.18 ], \"size\": [ 0.5, 0.6, 1.8 ], \"color\": \"secondary\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
      "code": "{\n \"id\": \"home\",\n \"name\": \"집\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.55 ], \"size\": [ 1.7, 1.4, 1.1 ], \"color\": \"white\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.5, 0, 1.5 ], \"size\": [ 1.15, 1.7, 0.28 ], \"rot\": [ 0, -32, 0 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.5, 0, 1.5 ], \"size\": [ 1.15, 1.7, 0.28 ], \"rot\": [ 0, 32, 0 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.2, -0.72, 0.37 ], \"size\": [ 0.4, 0.1, 0.7 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ -0.45, -0.72, 0.7 ], \"size\": [ 0.2, 0.08 ], \"rot\": [ 90, 0, 0 ], \"color\": \"neutral\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
        "cylinder",
        "roundbox",
        "capsule",
        "torus"
      ],
      "code": "{\n \"id\": \"piggy\",\n \"name\": \"돼지 저금통\",\n \"motion\": \"bounce\",\n \"parts\": [\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 1.05 ], \"size\": [ 1.1, 0.95, 0.95 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ -1.08, 0, 0.98 ], \"size\": [ 0.34, 0.4 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.45, 0.62, 1.88 ], \"size\": [ 0.34, 0.12, 0.4 ], \"rot\": [ -25, 0, 20 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ -0.45, -0.62, 1.88 ], \"size\": [ 0.34, 0.12, 0.4 ], \"rot\": [ 25, 0, -20 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.55, 0.42, 0.25 ], \"size\": [ 0.2, 0.6 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.55, -0.42, 0.25 ], \"size\": [ 0.2, 0.6 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.55, 0.42, 0.25 ], \"size\": [ 0.2, 0.6 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.55, -0.42, 0.25 ], \"size\": [ 0.2, 0.6 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"torus\", \"pos\": [ 1.15, 0, 1.3 ], \"size\": [ 0.17, 0.07 ], \"rot\": [ 0, 90, 0 ], \"color\": \"secondary\"\n  },\n  { \"shape\": \"cylinder\", \"pos\": [ 0.1, 0, 2 ], \"size\": [ 0.38, 0.14 ], \"rot\": [ 90, 0, 0 ], \"color\": \"neutral\"\n  }\n ]\n}",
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
      "parts": 8,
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
      "code": "{\n \"id\": \"receipt\",\n \"name\": \"영수증\",\n \"motion\": \"breathe\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.05 ], \"size\": [ 1.4, 0.28, 2 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ -0.45, 0, 0.1 ], \"size\": [ 0.26, 0.14, 0.2 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 0.1 ], \"size\": [ 0.26, 0.14, 0.2 ], \"color\": \"white\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.45, 0, 0.1 ], \"size\": [ 0.26, 0.14, 0.2 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.18, 1.65 ], \"size\": [ 0.08, 0.95 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.05, -0.18, 1.3 ], \"size\": [ 0.08, 0.85 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0, -0.18, 0.95 ], \"size\": [ 0.08, 0.95 ], \"rot\": [ 0, 90, 0 ], \"color\": \"neutral\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.25, -0.18, 0.55 ], \"size\": [ 0.1, 0.5 ], \"rot\": [ 0, 90, 0 ], \"color\": \"primary\"\n  }\n ]\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": true
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
              "parts": 8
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
              "parts": 8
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
              "parts": 8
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
              "parts": 8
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
              "parts": 8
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
              "parts": 8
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
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
        "sphere",
        "capsule"
      ],
      "code": "{\n \"id\": \"shield\",\n \"name\": \"방패와 체크\",\n \"motion\": \"pop\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 1.15 ], \"size\": [ 1.7, 0.5, 1.5 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, 0, 0.62 ], \"size\": [ 0.88, 0.28, 0.9 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, -0.2, 1.2 ], \"size\": [ 1.34, 0.2, 1.2 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0, -0.2, 0.7 ], \"size\": [ 0.67, 0.1, 0.62 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ -0.28, -0.4, 1 ], \"size\": [ 0.14, 0.5 ], \"rot\": [ 0, 45, 0 ], \"color\": \"white\"\n  },\n  { \"shape\": \"capsule\", \"pos\": [ 0.22, -0.4, 1.18 ], \"size\": [ 0.14, 0.9 ], \"rot\": [ 0, -45, 0 ], \"color\": \"white\"\n  }\n ]\n}",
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
      "code": "{\n \"id\": \"wallet\",\n \"name\": \"지갑\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"roundbox\", \"pos\": [ -0.05, 0.12, 1.62 ], \"size\": [ 1.7, 0.5, 0.4 ], \"color\": \"primary\", \"tone\": \"soft\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0, 0, 0.8 ], \"size\": [ 2, 0.9, 1.6 ], \"color\": \"primary\"\n  },\n  { \"shape\": \"roundbox\", \"pos\": [ 0.8, -0.5, 0.78 ], \"size\": [ 0.95, 0.3, 0.7 ], \"color\": \"primary\", \"tone\": \"deep\"\n  },\n  { \"shape\": \"sphere\", \"pos\": [ 0.78, -0.66, 0.78 ], \"size\": [ 0.17, 0.1, 0.17 ], \"color\": \"white\"\n  }\n ]\n}",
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
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
        "secondary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"giyeok\",\n \"name\": \"ㄱ\",\n \"motion\": \"wiggle\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"ㄱ\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"secondary\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
        "secondary"
      ],
      "shapes": [
        "glyph"
      ],
      "code": "{\n \"id\": \"don\",\n \"name\": \"돈\",\n \"motion\": \"breathe\",\n \"parts\": [\n  { \"shape\": \"glyph\", \"text\": \"돈\", \"font\": \"Pretendard\", \"weight\": 900, \"round\": 0.35, \"pos\": [ 0, 0, 1 ], \"size\": [ 2, 0.5 ], \"color\": \"secondary\", \"tone\": \"deep\"\n  }\n ],\n \"group\": \"hangul\"\n}",
      "ref": {
        "clay": {
          "personal": true,
          "blue": false
        },
        "gloss": {
          "personal": false,
          "blue": false
        },
        "glass": {
          "personal": false,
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
