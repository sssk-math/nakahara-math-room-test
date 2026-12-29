/* MathLAB platform catalog. 正式第3版・第4工程94教材対応表。記録・前提条件は管理しない。 */
(function install(root){
"use strict";
const DATA = [
 {
  "number": 1,
  "name": "第1学年",
  "label": "NUMBER LAB",
  "order": 1,
  "units": [
   {
    "id": "11",
    "number": 1,
    "name": "正の数・負の数",
    "order": 1,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": []
     },
     {
      "number": 2,
      "name": "加法・減法",
      "order": 2,
      "materials": [
       {
        "id": "112101",
        "formalName": "加法",
        "buttonName": "加法",
        "order": 1,
        "status": "open"
       },
       {
        "id": "112102",
        "formalName": "減法",
        "buttonName": "減法",
        "order": 2,
        "status": "open"
       },
       {
        "id": "112103",
        "formalName": "加法・減法",
        "buttonName": "加法・減法",
        "order": 3,
        "status": "open"
       },
       {
        "id": "112104",
        "formalName": "分数の加法・減法",
        "buttonName": "分数の加法・減法",
        "order": 4,
        "status": "open"
       },
       {
        "id": "112105",
        "formalName": "計算の工夫①（加法・減法）",
        "buttonName": "計算の工夫①",
        "order": 5,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "乗法・除法",
      "order": 3,
      "materials": [
       {
        "id": "112201",
        "formalName": "乗法",
        "buttonName": "乗法",
        "order": 6,
        "status": "open"
       },
       {
        "id": "112202",
        "formalName": "除法",
        "buttonName": "除法",
        "order": 7,
        "status": "open"
       },
       {
        "id": "112203",
        "formalName": "乗法・除法",
        "buttonName": "乗法・除法",
        "order": 8,
        "status": "open"
       },
       {
        "id": "112204",
        "formalName": "分数の乗法・除法",
        "buttonName": "分数の乗法・除法",
        "order": 9,
        "status": "open"
       },
       {
        "id": "112205",
        "formalName": "計算の工夫②（乗法・除法）",
        "buttonName": "計算の工夫②",
        "order": 10,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "いろいろな計算",
      "order": 4,
      "materials": [
       {
        "id": "112301",
        "formalName": "同じ数の積",
        "buttonName": "同じ数の積",
        "order": 11,
        "status": "pending"
       },
       {
        "id": "112302",
        "formalName": "四則計算①（かっこを含まない）",
        "buttonName": "四則計算①",
        "order": 12,
        "status": "pending"
       },
       {
        "id": "112303",
        "formalName": "四則計算②（かっこを含む）",
        "buttonName": "四則計算②",
        "order": 13,
        "status": "pending"
       },
       {
        "id": "112304",
        "formalName": "四則計算③（累乗を含む）",
        "buttonName": "四則計算③",
        "order": 14,
        "status": "pending"
       },
       {
        "id": "112305",
        "formalName": "分数の四則計算",
        "buttonName": "分数の四則計算",
        "order": 15,
        "status": "pending"
       },
       {
        "id": "112306",
        "formalName": "四則計算（総合）",
        "buttonName": "四則計算（総合）",
        "order": 16,
        "status": "pending"
       },
       {
        "id": "112307",
        "formalName": "計算の工夫③（分配法則）",
        "buttonName": "計算の工夫③",
        "order": 17,
        "status": "pending"
       }
      ]
     }
    ]
   },
   {
    "id": "12",
    "number": 2,
    "name": "文字の式",
    "order": 2,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": [
       {
        "id": "121101",
        "formalName": "文字式の表し方",
        "buttonName": "文字式の表し方",
        "order": 1,
        "status": "pending"
       },
       {
        "id": "121201",
        "formalName": "式の値",
        "buttonName": "式の値",
        "order": 2,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "加法・減法",
      "order": 2,
      "materials": [
       {
        "id": "122101",
        "formalName": "加法・減法",
        "buttonName": "加法・減法",
        "order": 3,
        "status": "pending"
       },
       {
        "id": "122102",
        "formalName": "分数を含む加法・減法",
        "buttonName": "分数を含む加法・減法",
        "order": 4,
        "status": "pending"
       },
       {
        "id": "122103",
        "formalName": "かっこがある加法・減法",
        "buttonName": "かっこがある加法・減法",
        "order": 5,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "乗法・除法・分配法則",
      "order": 3,
      "materials": [
       {
        "id": "122201",
        "formalName": "乗法・除法",
        "buttonName": "乗法・除法",
        "order": 6,
        "status": "pending"
       },
       {
        "id": "122202",
        "formalName": "分数を含む乗法・除法",
        "buttonName": "分数を含む乗法・除法",
        "order": 7,
        "status": "pending"
       },
       {
        "id": "122203",
        "formalName": "分配法則",
        "buttonName": "分配法則",
        "order": 8,
        "status": "pending"
       },
       {
        "id": "122204",
        "formalName": "分数式×数／分配法則を含む式の計算",
        "buttonName": "分数式×数／分配法則を含む式の計算",
        "order": 9,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "総合",
      "order": 4,
      "materials": [
       {
        "id": "122301",
        "formalName": "四則計算（総合）",
        "buttonName": "四則計算（総合）",
        "order": 10,
        "status": "pending"
       }
      ]
     }
    ]
   },
   {
    "id": "13",
    "number": 3,
    "name": "方程式",
    "order": 3,
    "categories": [
     {
      "number": 1,
      "name": "基本の一次方程式",
      "order": 1,
      "materials": [
       {
        "id": "132101",
        "formalName": "等式の性質、基本の一次方程式",
        "buttonName": "等式の性質 基本の一次方程式",
        "order": 1,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "かっこ・小数・大きい数を含む方程式",
      "order": 2,
      "materials": [
       {
        "id": "132201",
        "formalName": "かっこを含む方程式",
        "buttonName": "分配法則を含む",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "132301",
        "formalName": "小数、大きい数を含む方程式",
        "buttonName": "小数、大きい数を含む",
        "order": 3,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "分数を含む方程式",
      "order": 3,
      "materials": [
       {
        "id": "132401",
        "formalName": "分数をふくむ方程式（分数を1つ含む）",
        "buttonName": "分数を１つ含む",
        "order": 4,
        "status": "pending"
       },
       {
        "id": "132402",
        "formalName": "分数をふくむ方程式（同じ分母をふくむ）",
        "buttonName": "同じ分母を含む",
        "order": 5,
        "status": "pending"
       },
       {
        "id": "132403",
        "formalName": "分数をふくむ方程式（異なる分母をふくむ）",
        "buttonName": "異なる分母を含む",
        "order": 6,
        "status": "pending"
       },
       {
        "id": "132404",
        "formalName": "分数をふくむ方程式（分数式をふくむ）",
        "buttonName": "分数式を含む",
        "order": 7,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "比例式・総合",
      "order": 4,
      "materials": [
       {
        "id": "132501",
        "formalName": "比例式",
        "buttonName": "比例式",
        "order": 8,
        "status": "pending"
       },
       {
        "id": "132601",
        "formalName": "一次方程式（総合）",
        "buttonName": "一次方程式（総合）",
        "order": 9,
        "status": "pending"
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "number": 2,
  "name": "第2学年",
  "label": "LOGIC LAB",
  "order": 2,
  "units": [
   {
    "id": "21",
    "number": 1,
    "name": "文字の式",
    "order": 1,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": [
       {
        "id": "211101",
        "formalName": "単項式・多項式",
        "buttonName": "単項式・多項式",
        "order": 1,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "式の計算",
      "order": 2,
      "materials": [
       {
        "id": "212101",
        "formalName": "多項式の計算",
        "buttonName": "多項式の計算",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "212102",
        "formalName": "分数を含む多項式の計算",
        "buttonName": "分数を含む多項式の計算",
        "order": 3,
        "status": "pending"
       },
       {
        "id": "212201",
        "formalName": "単項式の乗法・除法",
        "buttonName": "単項式の乗法・除法",
        "order": 4,
        "status": "pending"
       },
       {
        "id": "212202",
        "formalName": "分数を含む単項式の計算",
        "buttonName": "分数を含む単項式の計算",
        "order": 5,
        "status": "pending"
       },
       {
        "id": "212301",
        "formalName": "文字式の四則計算（総合）",
        "buttonName": "文字式の四則計算（総合）",
        "order": 6,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "式の値・等式の変形",
      "order": 3,
      "materials": [
       {
        "id": "212401",
        "formalName": "式の値",
        "buttonName": "式の値",
        "order": 7,
        "status": "pending"
       },
       {
        "id": "212501",
        "formalName": "等式の変形",
        "buttonName": "等式の変形",
        "order": 8,
        "status": "pending"
       }
      ]
     }
    ]
   },
   {
    "id": "22",
    "number": 2,
    "name": "連立方程式",
    "order": 2,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": [
       {
        "id": "221101",
        "formalName": "連立方程式の解",
        "buttonName": "解",
        "order": 1,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "加減法・代入法",
      "order": 2,
      "materials": [
       {
        "id": "222101",
        "formalName": "加減法①",
        "buttonName": "加減法①",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "222102",
        "formalName": "加減法②",
        "buttonName": "加減法②",
        "order": 3,
        "status": "pending"
       },
       {
        "id": "222103",
        "formalName": "加減法③",
        "buttonName": "加減法③",
        "order": 4,
        "status": "pending"
       },
       {
        "id": "222201",
        "formalName": "代入法",
        "buttonName": "代入法",
        "order": 5,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "いろいろな形の連立方程式",
      "order": 3,
      "materials": [
       {
        "id": "222301",
        "formalName": "かっこ・小数・大きい数を含む連立方程式",
        "buttonName": "かっこ・小数・大きい数を含む",
        "order": 6,
        "status": "pending"
       },
       {
        "id": "222302",
        "formalName": "分数を含む連立方程式",
        "buttonName": "分数を含む",
        "order": 7,
        "status": "pending"
       },
       {
        "id": "222303",
        "formalName": "いろいろな形の連立方程式",
        "buttonName": "いろいろな形",
        "order": 8,
        "status": "pending"
       },
       {
        "id": "222304",
        "formalName": "A＝B＝Cの形の連立方程式",
        "buttonName": "A＝B＝Cの形",
        "order": 9,
        "status": "pending"
       },
       {
        "id": "222305",
        "formalName": "比を含む連立方程式",
        "buttonName": "比を含む",
        "order": 10,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "総合",
      "order": 4,
      "materials": [
       {
        "id": "222401",
        "formalName": "連立方程式の総合演習",
        "buttonName": "総合演習",
        "order": 11,
        "status": "pending"
       }
      ]
     }
    ]
   }
  ]
 },
 {
  "number": 3,
  "name": "第3学年",
  "label": "THEORY LAB",
  "order": 3,
  "units": [
   {
    "id": "31",
    "number": 1,
    "name": "式の展開と因数分解",
    "order": 1,
    "categories": [
     {
      "number": 1,
      "name": "分配法則",
      "order": 1,
      "materials": [
       {
        "id": "312101",
        "formalName": "単項式と多項式の乗法・除法",
        "buttonName": "単項式と多項式の乗法・除法",
        "order": 1,
        "status": "pending"
       },
       {
        "id": "312102",
        "formalName": "分数を含む単項式と多項式の計算",
        "buttonName": "分数を含む単項式と多項式の計算",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "312103",
        "formalName": "共通因数による因数分解",
        "buttonName": "共通因数による因数分解",
        "order": 3,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "多項式の乗法",
      "order": 2,
      "materials": [
       {
        "id": "312201",
        "formalName": "多項式の乗法",
        "buttonName": "多項式の乗法",
        "order": 4,
        "status": "pending"
       },
       {
        "id": "312202",
        "formalName": "乗法公式①",
        "buttonName": "乗法公式①",
        "order": 5,
        "status": "pending"
       },
       {
        "id": "312203",
        "formalName": "公式を利用した因数分解①",
        "buttonName": "公式を利用した因数分解①",
        "order": 6,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "和・差の平方",
      "order": 3,
      "materials": [
       {
        "id": "312301",
        "formalName": "乗法公式②",
        "buttonName": "乗法公式②",
        "order": 7,
        "status": "pending"
       },
       {
        "id": "312302",
        "formalName": "公式を利用した因数分解②",
        "buttonName": "公式を利用した因数分解②",
        "order": 8,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "和と差の積",
      "order": 4,
      "materials": [
       {
        "id": "312401",
        "formalName": "乗法公式③",
        "buttonName": "乗法公式③",
        "order": 9,
        "status": "pending"
       },
       {
        "id": "312402",
        "formalName": "公式を利用した因数分解③",
        "buttonName": "公式を利用した因数分解③",
        "order": 10,
        "status": "pending"
       }
      ]
     },
     {
      "number": 5,
      "name": "いろいろな計算",
      "order": 5,
      "materials": [
       {
        "id": "312501",
        "formalName": "いろいろな式の展開①",
        "buttonName": "いろいろな式の展開①",
        "order": 11,
        "status": "pending"
       },
       {
        "id": "312502",
        "formalName": "いろいろな因数分解①",
        "buttonName": "いろいろな因数分解①",
        "order": 12,
        "status": "pending"
       },
       {
        "id": "312503",
        "formalName": "いろいろな式の展開②",
        "buttonName": "いろいろな式の展開②",
        "order": 13,
        "status": "pending"
       },
       {
        "id": "312504",
        "formalName": "いろいろな因数分解②",
        "buttonName": "いろいろな因数分解②",
        "order": 14,
        "status": "pending"
       },
       {
        "id": "312505",
        "formalName": "式の値",
        "buttonName": "式の値",
        "order": 15,
        "status": "pending"
       },
       {
        "id": "312506",
        "formalName": "乗法公式を利用した数の計算",
        "buttonName": "乗法公式を利用した数の計算",
        "order": 16,
        "status": "pending"
       },
       {
        "id": "312507",
        "formalName": "展開・因数分解の総合演習",
        "buttonName": "展開・因数分解の総合演習",
        "order": 17,
        "status": "pending"
       }
      ]
     }
    ]
   },
   {
    "id": "32",
    "number": 2,
    "name": "平方根",
    "order": 2,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": [
       {
        "id": "321101",
        "formalName": "平方根の意味と大小",
        "buttonName": "平方根の意味と大小",
        "order": 1,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "根号の変形・乗除",
      "order": 2,
      "materials": [
       {
        "id": "322101",
        "formalName": "根号を含む式の変形",
        "buttonName": "根号を含む式の変形",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "322102",
        "formalName": "平方根の乗法・除法",
        "buttonName": "乗法・除法",
        "order": 3,
        "status": "pending"
       },
       {
        "id": "322103",
        "formalName": "分母の有理化",
        "buttonName": "分母の有理化",
        "order": 4,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "加法・減法・四則計算",
      "order": 3,
      "materials": [
       {
        "id": "322201",
        "formalName": "平方根の加法・減法①",
        "buttonName": "加法・減法①",
        "order": 5,
        "status": "pending"
       },
       {
        "id": "322202",
        "formalName": "平方根の加法・減法②",
        "buttonName": "加法・減法②",
        "order": 6,
        "status": "pending"
       },
       {
        "id": "322203",
        "formalName": "平方根の四則計算",
        "buttonName": "四則計算",
        "order": 7,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "いろいろな計算",
      "order": 4,
      "materials": [
       {
        "id": "322301",
        "formalName": "平方根を含む式の展開①",
        "buttonName": "式の展開①",
        "order": 8,
        "status": "pending"
       },
       {
        "id": "322302",
        "formalName": "平方根を含む式の展開②",
        "buttonName": "式の展開②",
        "order": 9,
        "status": "pending"
       },
       {
        "id": "322303",
        "formalName": "平方根を含む式の値",
        "buttonName": "式の値",
        "order": 10,
        "status": "pending"
       },
       {
        "id": "322304",
        "formalName": "平方根の総合演習",
        "buttonName": "総合演習",
        "order": 11,
        "status": "pending"
       }
      ]
     }
    ]
   },
   {
    "id": "33",
    "number": 3,
    "name": "二次方程式",
    "order": 3,
    "categories": [
     {
      "number": 1,
      "name": "基本理解",
      "order": 1,
      "materials": [
       {
        "id": "331101",
        "formalName": "二次方程式の意味と解",
        "buttonName": "意味と解",
        "order": 1,
        "status": "pending"
       }
      ]
     },
     {
      "number": 2,
      "name": "平方根・平方完成",
      "order": 2,
      "materials": [
       {
        "id": "332101",
        "formalName": "平方根を利用する解法①",
        "buttonName": "平方根を利用する解法①",
        "order": 2,
        "status": "pending"
       },
       {
        "id": "332102",
        "formalName": "平方根を利用する解法②",
        "buttonName": "平方根を利用する解法②",
        "order": 3,
        "status": "pending"
       },
       {
        "id": "332103",
        "formalName": "平方完成を利用する解法",
        "buttonName": "平方完成を利用する解法",
        "order": 4,
        "status": "pending"
       }
      ]
     },
     {
      "number": 3,
      "name": "解の公式",
      "order": 3,
      "materials": [
       {
        "id": "332201",
        "formalName": "解の公式①",
        "buttonName": "解の公式①",
        "order": 5,
        "status": "pending"
       },
       {
        "id": "332202",
        "formalName": "解の公式②",
        "buttonName": "解の公式②",
        "order": 6,
        "status": "pending"
       }
      ]
     },
     {
      "number": 4,
      "name": "因数分解",
      "order": 4,
      "materials": [
       {
        "id": "332301",
        "formalName": "因数分解を利用する解法①",
        "buttonName": "因数分解を利用する解法①",
        "order": 7,
        "status": "pending"
       },
       {
        "id": "332302",
        "formalName": "因数分解を利用する解法②",
        "buttonName": "因数分解を利用する解法②",
        "order": 8,
        "status": "pending"
       }
      ]
     },
     {
      "number": 5,
      "name": "いろいろな二次方程式",
      "order": 5,
      "materials": [
       {
        "id": "332401",
        "formalName": "いろいろな二次方程式①",
        "buttonName": "いろいろな形①",
        "order": 9,
        "status": "pending"
       },
       {
        "id": "332402",
        "formalName": "いろいろな二次方程式②",
        "buttonName": "いろいろな形②",
        "order": 10,
        "status": "pending"
       },
       {
        "id": "332403",
        "formalName": "二次方程式の総合演習",
        "buttonName": "総合演習",
        "order": 11,
        "status": "pending"
       }
      ]
     }
    ]
   }
  ]
 }
];
const SHELLS = Object.freeze([
 {id:"14",number:4,name:"比例と反比例",order:4},
 {id:"15",number:5,name:"平面図形",order:5},
 {id:"16",number:6,name:"空間図形",order:6},
 {id:"17",number:7,name:"データの活用",order:7}
].map(Object.freeze));
const freeze = x=>{if(x&&typeof x==="object"){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const ordered=(items,label)=>{if(!Array.isArray(items)||items.some((x,i)=>!x||x.order!==i+1))throw Error("教材管理データの順序: "+label);};
function createCatalog(input){
 const grades=JSON.parse(JSON.stringify(input));ordered(grades,"学年");
 if(grades.length!==3)throw Error("学年数");
 const materials=[],units=[],byId=Object.create(null),byUnit=Object.create(null);
 for(const g of grades){
  if(g.number!==g.order||!nonempty(g.name)||!nonempty(g.label))throw Error("学年");
  ordered(g.units,"単元");
  for(const u of g.units){
   if(u.number!==u.order||u.id!==String(g.number)+u.number||!nonempty(u.name)||byUnit[u.id])throw Error("単元");
   ordered(u.categories,"分類");
   const group={...u,grade:g.number};units.push(group);byUnit[u.id]=group;
   let sequence=0;
   for(const c of u.categories){
    if(c.number!==c.order||!nonempty(c.name)||!Array.isArray(c.materials))throw Error("分類");
    for(const m of c.materials){
     if(!/^\d{6}$/.test(m.id)||!m.id.startsWith(u.id)||byId[m.id]||m.order!==++sequence||!nonempty(m.formalName)||!nonempty(m.buttonName)||!["open","pending"].includes(m.status))throw Error("教材: "+m.id);
     const item={...m,grade:g.number,unitId:u.id,unitNumber:u.number,unitName:u.name,categoryNumber:c.number,categoryName:c.name};
     byId[m.id]=item;materials.push(item);
    }
   }
  }
 }
 freeze(grades);freeze(units);freeze(materials);
 const find=id=>byId[id]||null;
 const resolveUnit=id=>typeof id==="string"&&/^[1-3][1-9](?:[12])?$/.test(id)?byUnit[id.slice(0,2)]||null:null;
 const openMaterials=materials.filter(m=>m.status==="open");freeze(openMaterials);
 const counts=grade=>{const list=grade===undefined?materials:materials.filter(m=>m.grade===grade),open=list.filter(m=>m.status==="open").length;return Object.freeze({open,total:list.length,pending:list.length-open});};
 const canEnterGrade=(grade,no)=>Number.isInteger(grade)&&grade>=1&&grade<=3&&typeof no==="string"&&/^(?:[1-3][1-5](?:0[1-9]|[12][0-9]|3[0-5])|6113|1013|0201|9999)$/.test(no)&&(["9999","1013","0201"].includes(no)|| (no==="6113"?grade===1:grade<=Number(no[0])));
 const gradeState=(grade,no)=>!grades.some(g=>g.number===grade)?"pending":no==="9999"?"open":!openMaterials.some(m=>m.grade===grade)?"pending":canEnterGrade(grade,no)?"open":"locked";
 const unitState=(id,no)=>{const u=resolveUnit(id);return !u?"pending":no==="9999"?"open":!openMaterials.some(m=>m.unitId===u.id)?"pending":canEnterGrade(u.grade,no)?"open":"locked";};
 const canEnterMaterial=(id,no)=>{const m=find(id);return !!m&&m.status==="open"&&canEnterGrade(m.grade,no);};
 return Object.freeze({grades,units,materials,openMaterials,find,resolveUnit,counts,canEnterGrade,gradeState,unitState,canEnterMaterial,shells:SHELLS});
}
root.MathLabMaterials=createCatalog(DATA);
if(typeof module==="object"&&module.exports)module.exports=Object.freeze({catalog:root.MathLabMaterials,createCatalog});
})(typeof window!=="undefined"?window:globalThis);
