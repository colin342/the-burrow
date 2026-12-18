/** WarmNest: 2-floor house plan, generated from the WarmNest floorplan (plan.py, metres)
 * by gen_burrow.py: one scale for both floors (62 px/m), the front of the house (the street)
 * at the top, each floor centred on its own canvas. Do not edit by hand. */
export const MAP_PLAN = {
  "canvas": {
    "width": 1067,
    "height": 1067,
    "scale": 62,
    "minX": -8.6,
    "minZ": -8.6
  },
  "floors": {
    "1": {
      "image": "/map/flat-f1.webp"
    },
    "2": {
      "image": "/map/flat-f2.webp"
    }
  },
  "rooms": {
    "garage": {
      "floor": 1,
      "polygon": [
        {
          "x": 306.9,
          "y": 72.8
        },
        {
          "x": 491.7,
          "y": 72.8
        },
        {
          "x": 491.7,
          "y": 373.5
        },
        {
          "x": 306.9,
          "y": 373.5
        }
      ],
      "center": {
        "x": 399.3,
        "y": 223.2
      },
      "crop": {
        "x": 306.9,
        "y": 72.8,
        "w": 184.8,
        "h": 300.7
      }
    },
    "study": {
      "floor": 1,
      "polygon": [
        {
          "x": 491.7,
          "y": 72.8
        },
        {
          "x": 688.2,
          "y": 72.8
        },
        {
          "x": 688.2,
          "y": 373.5
        },
        {
          "x": 491.7,
          "y": 373.5
        }
      ],
      "center": {
        "x": 589.9,
        "y": 223.2
      },
      "crop": {
        "x": 491.7,
        "y": 72.8,
        "w": 196.5,
        "h": 300.7
      }
    },
    "entry": {
      "floor": 1,
      "polygon": [
        {
          "x": 688.2,
          "y": 72.8
        },
        {
          "x": 759.5,
          "y": 72.8
        },
        {
          "x": 759.5,
          "y": 373.5
        },
        {
          "x": 688.2,
          "y": 373.5
        }
      ],
      "center": {
        "x": 723.5,
        "y": 227.8
      },
      "crop": {
        "x": 688.2,
        "y": 72.8,
        "w": 71.3,
        "h": 300.7
      }
    },
    "kitchen": {
      "floor": 1,
      "polygon": [
        {
          "x": 306.9,
          "y": 373.5
        },
        {
          "x": 492.9,
          "y": 373.5
        },
        {
          "x": 492.9,
          "y": 789
        },
        {
          "x": 306.9,
          "y": 789
        }
      ],
      "center": {
        "x": 406.1,
        "y": 587.5
      },
      "crop": {
        "x": 306.9,
        "y": 373.5,
        "w": 186,
        "h": 415.4
      }
    },
    "living": {
      "floor": 1,
      "polygon": [
        {
          "x": 492.9,
          "y": 373.5
        },
        {
          "x": 759.5,
          "y": 373.5
        },
        {
          "x": 759.5,
          "y": 789
        },
        {
          "x": 492.9,
          "y": 789
        }
      ],
      "center": {
        "x": 654.1,
        "y": 463.4
      },
      "crop": {
        "x": 492.9,
        "y": 373.5,
        "w": 266.6,
        "h": 415.4
      }
    },
    "guest-bath": {
      "floor": 1,
      "polygon": [
        {
          "x": 306.9,
          "y": 789
        },
        {
          "x": 390.6,
          "y": 789
        },
        {
          "x": 390.6,
          "y": 993.5
        },
        {
          "x": 306.9,
          "y": 993.5
        }
      ],
      "center": {
        "x": 348.8,
        "y": 891.2
      },
      "crop": {
        "x": 306.9,
        "y": 789,
        "w": 83.7,
        "h": 204.6
      }
    },
    "pantry": {
      "floor": 1,
      "polygon": [
        {
          "x": 390.6,
          "y": 789
        },
        {
          "x": 492.9,
          "y": 789
        },
        {
          "x": 492.9,
          "y": 993.5
        },
        {
          "x": 390.6,
          "y": 993.5
        }
      ],
      "center": {
        "x": 441.8,
        "y": 891.2
      },
      "crop": {
        "x": 390.6,
        "y": 789,
        "w": 102.3,
        "h": 204.6
      }
    },
    "bath": {
      "floor": 2,
      "polygon": [
        {
          "x": 306.9,
          "y": 72.8
        },
        {
          "x": 487.9,
          "y": 72.8
        },
        {
          "x": 487.9,
          "y": 286.8
        },
        {
          "x": 306.9,
          "y": 286.8
        }
      ],
      "center": {
        "x": 397.4,
        "y": 179.8
      },
      "crop": {
        "x": 306.9,
        "y": 72.8,
        "w": 181,
        "h": 213.9
      }
    },
    "spare-bedroom": {
      "floor": 2,
      "polygon": [
        {
          "x": 487.9,
          "y": 72.8
        },
        {
          "x": 759.5,
          "y": 72.8
        },
        {
          "x": 759.5,
          "y": 286.8
        },
        {
          "x": 487.9,
          "y": 286.8
        }
      ],
      "center": {
        "x": 623.7,
        "y": 179.8
      },
      "crop": {
        "x": 487.9,
        "y": 72.8,
        "w": 271.6,
        "h": 213.9
      }
    },
    "dressing": {
      "floor": 2,
      "polygon": [
        {
          "x": 306.9,
          "y": 286.8
        },
        {
          "x": 492.9,
          "y": 286.8
        },
        {
          "x": 492.9,
          "y": 575
        },
        {
          "x": 306.9,
          "y": 575
        }
      ],
      "center": {
        "x": 406.1,
        "y": 401.4
      },
      "crop": {
        "x": 306.9,
        "y": 286.8,
        "w": 186,
        "h": 288.3
      }
    },
    "hallway": {
      "floor": 2,
      "polygon": [
        {
          "x": 492.9,
          "y": 286.8
        },
        {
          "x": 759.5,
          "y": 286.8
        },
        {
          "x": 759.5,
          "y": 351.8
        },
        {
          "x": 492.9,
          "y": 351.8
        }
      ],
      "center": {
        "x": 567.3,
        "y": 319.6
      },
      "crop": {
        "x": 492.9,
        "y": 286.8,
        "w": 266.6,
        "h": 65.1
      }
    },
    "master": {
      "floor": 2,
      "polygon": [
        {
          "x": 492.9,
          "y": 351.8
        },
        {
          "x": 759.5,
          "y": 351.8
        },
        {
          "x": 759.5,
          "y": 575
        },
        {
          "x": 492.9,
          "y": 575
        }
      ],
      "center": {
        "x": 647.9,
        "y": 469.7
      },
      "crop": {
        "x": 492.9,
        "y": 351.8,
        "w": 266.6,
        "h": 223.2
      }
    }
  },
  "openings": {
    "1": [
      {
        "id": "front_door",
        "kind": "door",
        "x": 3.11,
        "z": -7.425,
        "w": 0.76,
        "yaw": 0,
        "wall": "f1-front-entry"
      },
      {
        "id": "garage_overhead",
        "kind": "overhead",
        "x": -2.195,
        "z": -7.425,
        "w": 2.23,
        "yaw": 0,
        "wall": "f1-front-garage"
      },
      {
        "id": "study_window",
        "kind": "window",
        "x": 0.775,
        "z": -7.425,
        "w": 1.29,
        "yaw": 0,
        "wall": "f1-front-study"
      },
      {
        "id": "living_window_back",
        "kind": "window",
        "x": 1.5,
        "z": 4.125,
        "w": 4.1,
        "yaw": 0,
        "wall": "f1-back-living"
      },
      {
        "id": "garage_door",
        "kind": "door",
        "x": -0.67,
        "z": -3.335,
        "w": 0.98,
        "yaw": 90,
        "wall": "f1-garage-east"
      },
      {
        "id": "study_door",
        "kind": "door",
        "x": 2.5,
        "z": -3.335,
        "w": 0.98,
        "yaw": 90,
        "wall": "f1-study-east"
      },
      {
        "id": "entry_living_door",
        "kind": "door",
        "x": 3.1,
        "z": -2.575,
        "w": 0.9,
        "yaw": 0,
        "wall": "f1-entry-south"
      },
      {
        "id": "kitchen_living_north",
        "kind": "opening",
        "x": -0.65,
        "z": -1.89,
        "w": 0.67,
        "yaw": 90,
        "wall": "f1-kitchen-east"
      },
      {
        "id": "kitchen_pass_through",
        "kind": "pass-through",
        "x": -0.65,
        "z": 2.135,
        "w": 1.3,
        "yaw": 90,
        "wall": "f1-kitchen-east"
      },
      {
        "id": "kitchen_living_south",
        "kind": "opening",
        "x": -0.65,
        "z": 3.535,
        "w": 0.8,
        "yaw": 90,
        "wall": "f1-kitchen-east"
      },
      {
        "id": "toilet_door",
        "kind": "door",
        "x": -3.08,
        "z": 4.125,
        "w": 0.86,
        "yaw": 0,
        "wall": "f1-toilet-north"
      },
      {
        "id": "side_kitchen_door",
        "kind": "door",
        "x": -1.505,
        "z": 4.125,
        "w": 0.77,
        "yaw": 0,
        "wall": "f1-side-kitchen-north"
      }
    ],
    "2": [
      {
        "id": "bath_window",
        "kind": "window",
        "x": -1.25,
        "z": -7.425,
        "w": 0.9,
        "yaw": 0,
        "wall": "f2-front-bath"
      },
      {
        "id": "spare_window",
        "kind": "window",
        "x": 0.51,
        "z": -7.425,
        "w": 2.34,
        "yaw": 0,
        "wall": "f2-front-spare"
      },
      {
        "id": "bath_door",
        "kind": "door",
        "x": -1.99,
        "z": -3.975,
        "w": 0.76,
        "yaw": 0,
        "wall": "f2-bath-south"
      },
      {
        "id": "spare_door",
        "kind": "door",
        "x": 1.19,
        "z": -3.975,
        "w": 0.76,
        "yaw": 0,
        "wall": "f2-spare-south"
      },
      {
        "id": "bedroom_door",
        "kind": "door",
        "x": 1.19,
        "z": -2.925,
        "w": 0.76,
        "yaw": 0,
        "wall": "f2-bedroom-north"
      }
    ]
  },
  "stairOpening": {
    "1": [
      {
        "x": 306.9,
        "y": 373.5
      },
      {
        "x": 364.6,
        "y": 373.5
      },
      {
        "x": 364.6,
        "y": 539.7
      },
      {
        "x": 306.9,
        "y": 539.7
      }
    ],
    "2": [
      {
        "x": 306.9,
        "y": 346.3
      },
      {
        "x": 367,
        "y": 346.3
      },
      {
        "x": 367,
        "y": 494.4
      },
      {
        "x": 306.9,
        "y": 494.4
      }
    ]
  },
  "furniture": {
    "1": [
      {
        "id": "stairs",
        "kind": "stairs",
        "x": -3.185,
        "z": -1.235,
        "w": 0.93,
        "d": 2.68,
        "steps": 8
      },
      {
        "id": "kitchen-cabinet",
        "kind": "cabinet",
        "x": -1.865,
        "z": -2.38,
        "w": 0.99,
        "d": 0.31
      },
      {
        "id": "kitchen-counter",
        "kind": "counter",
        "x": -1.055,
        "z": 0.74,
        "w": 0.69,
        "d": 4.45
      },
      {
        "id": "kitchen-cupboard",
        "kind": "cupboard",
        "x": -2.975,
        "z": 2.255,
        "w": 1.23,
        "d": 1.06
      },
      {
        "id": "living-fireplace",
        "kind": "fireplace",
        "x": -0.11,
        "z": -0.055,
        "w": 0.96,
        "d": 2.36
      },
      {
        "id": "living-pillar",
        "kind": "pillar",
        "x": 3.47,
        "z": 0.775,
        "w": 0.24,
        "d": 0.7
      }
    ],
    "2": [
      {
        "id": "stairs",
        "kind": "stairs",
        "x": -3.165,
        "z": -1.82,
        "w": 0.97,
        "d": 2.39,
        "steps": 7
      },
      {
        "id": "cozy-stairs",
        "kind": "stairs",
        "x": 2.7,
        "z": -3.275,
        "w": 1.9,
        "d": 0.7,
        "steps": 6
      },
      {
        "id": "dressing-closet",
        "kind": "closet",
        "x": -1.075,
        "z": -0.355,
        "w": 0.73,
        "d": 1.94
      },
      {
        "id": "bedroom-wardrobe",
        "kind": "wardrobe",
        "x": -0.27,
        "z": -1.125,
        "w": 0.64,
        "d": 3.48
      },
      {
        "id": "attic-hatch",
        "kind": "hatch",
        "x": -3.01,
        "z": -3.565,
        "w": 1.16,
        "d": 0.7
      }
    ]
  },
  "sourceRoomMap": {
    "1": {
      "garage": "garage",
      "study": "study",
      "entry": "entry",
      "kitchen": "kitchen",
      "living": "living",
      "guest-bath": "guest-bath",
      "pantry": "pantry"
    },
    "2": {
      "bath": "bath",
      "spare-bedroom": "spare-bedroom",
      "dressing": "dressing",
      "hallway": "hallway",
      "master": "master"
    }
  },
  "garage": {
    "x": -3.65,
    "z": -7.425,
    "w": 2.98,
    "d": 4.85
  }
} as const;
