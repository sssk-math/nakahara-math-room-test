/* MathLAB 122301 四則計算（総合）. Formal 1st edition candidate; source six frozen deterministic math-key index. */
(function(root){'use strict';const engine=typeof module==='object'&&module.exports?require('./mathlab_engine.js'):root.MathLABEngine,linear=typeof module==='object'&&module.exports?require('./mathlab_linear.js'):root.MathLABLinear;if(!engine||!linear)throw Error('122301 common contract');
/* Deterministic math-key index only. Source keys audited separately. */
const REVIEW_INDEX={"complete":true,"sources":[{"id":"122101","sourceSHA256":"8d07e389182e98acd42e446afa87ca2478afc3dc9b7bba2d2482d5897584a047","generationVersion":1,"problemSetId":"122101-main","seedList":["mathlab:122101:1:1:practice","mathlab:122101:1:2:practice","mathlab:122101:1:3:practice","mathlab:122101:1:4:practice","mathlab:122101:1:5:practice"],"canonicalKeySHA":"207f52b7babea2777ea007d4ef67dc0ec35ee6cea95079458eb3b07f3aa0ede6","count":500},{"id":"122102","sourceSHA256":"c1af7813b7b4ee86500d8bc3aff3b38d02b653618079e08bfa5362c7158fcd02","generationVersion":1,"problemSetId":"122102-main","seedList":["mathlab:122102:1:1:practice","mathlab:122102:1:2:practice","mathlab:122102:1:3:practice","mathlab:122102:1:4:practice","mathlab:122102:1:5:practice"],"canonicalKeySHA":"f7ecf01106c1aee47bf76b996323bd4af1e06139b3673023336dd44f1c8b5586","count":500},{"id":"122103","sourceSHA256":"466bee46a101ea43dddb4c94ee9b109d9f8a4401f4871e63faa86784c0d2dbe8","generationVersion":1,"problemSetId":"122103-main","seedList":["mathlab:122103:1:1:practice","mathlab:122103:1:2:practice","mathlab:122103:1:3:practice","mathlab:122103:1:4:practice","mathlab:122103:1:5:practice"],"canonicalKeySHA":"3eec7c766968e99a18f5eab15f6ee521143972684fa6d9acf26f964473303643","count":500},{"id":"122201","sourceSHA256":"8967cec53b832dbb08b69f2c4acce58fea2aa98cf4c03807ff23e4d1927d638a","generationVersion":1,"problemSetId":"122201-main","seedList":["mathlab:122201:1:1:practice","mathlab:122201:1:2:practice","mathlab:122201:1:3:practice","mathlab:122201:1:4:practice","mathlab:122201:1:5:practice"],"canonicalKeySHA":"cd8470ee5a5252dab69fb0a10e07749ab25b136cb8d1c66a0031a84712f06810","count":500},{"id":"122202","sourceSHA256":"d2de09fa043d9106ee4264acb4b6283cf296e1f65352cafa08bfcd68168a206d","generationVersion":1,"problemSetId":"122202-main","seedList":["mathlab:122202:1:1:practice","mathlab:122202:1:2:practice","mathlab:122202:1:3:practice","mathlab:122202:1:4:practice","mathlab:122202:1:5:practice"],"canonicalKeySHA":"a6c9fb6f851b3079aff119372f6d9bb1c637fa27f030ff30c0e93af2176c359c","count":500},{"id":"122203","sourceSHA256":"80430f0f9654e4aca2a60cf4407cce47ba1388788f5cb1cd91884e3883e2339c","generationVersion":1,"problemSetId":"122203-main","seedList":["mathlab:122203:1:1:practice","mathlab:122203:1:2:practice","mathlab:122203:1:3:practice","mathlab:122203:1:4:practice","mathlab:122203:1:5:practice"],"canonicalKeySHA":"ca38ae1997b914985707a2ca88f678beae64bf03b884709f3ea982946f7490cf","count":500}],"rawCount":3000,"distinctCount":3000,"keysSHA":"fa9148320385ebbeb1fcd494ca5a6cac11162a6769202548b8e250fd2126d7f9","keys":["a(+c(f(i1,i10),v),+f(i12,i7),+u-(f(i12,i7)),-c(f(i1,i10),v))","a(+c(f(i1,i12),v),+c(f(i7,i9),v),-f(i12,i7))","a(+c(f(i1,i12),v),+f(i11,i4),+f(i9,i4),+u-(c(f(i13,i2),v)))","a(+c(f(i1,i2),v),+c(f(i6,i5),v),-u-(i15))","a(+c(f(i1,i2),v),+c(f(i7,i3),v),+u-(c(f(i5,i6),v)))","a(+c(f(i1,i2),v),+c(f(i7,i6),v),+u-(c(f(i5,i3),v)))","a(+c(f(i1,i2),v),+c(i5,v))","a(+c(f(i1,i2),v),+u-(c(f(i1,i3),v)))","a(+c(f(i1,i2),v),+u-(c(f(i14,i5),v)),-u-(c(f(i13,i10),v)))","a(+c(f(i1,i2),v),+u-(c(f(i6,i11),v)))","a(+c(f(i1,i2),v),+u-(c(i2,v)))","a(+c(f(i1,i2),v),+u-(c(i6,v)))","a(+c(f(i1,i2),v),-c(f(i1,i4),v))","a(+c(f(i1,i2),v),-c(f(i3,i4),v))","a(+c(f(i1,i2),v),-c(f(i5,i8),v))","a(+c(f(i1,i2),v),-u-(c(f(i2,i5),v)))","a(+c(f(i1,i3),v),+u-(f(i7,i6)),-c(f(i1,i2),v))","a(+c(f(i1,i3),v),-c(f(i5,i9),v))","a(+c(f(i1,i3),v),-u-(c(f(i2,i3),v)))","a(+c(f(i1,i3),v),-u-(c(f(i8,i3),v)))","a(+c(f(i1,i4),v),+c(f(i7,i8),v),+u-(c(i8,v)),-c(f(i9,i8),v))","a(+c(f(i1,i4),v),+c(f(i9,i2),v),+u-(c(f(i3,i4),v)))","a(+c(f(i1,i4),v),+f(i11,i6),+f(i9,i2))","a(+c(f(i1,i4),v),+u-(c(f(i4,i7),v)))","a(+c(f(i1,i4),v),+u-(c(f(i5,i12),v)),+u-(c(f(i7,i6),v)),-c(f(i8,i3),v))","a(+c(f(i1,i4),v),-c(f(i7,i8),v))","a(+c(f(i1,i4),v),-f(i7,i4),-u-(c(f(i3,i5),v)))","a(+c(f(i1,i4),v),-i2,-u-(c(f(i1,i6),v)))","a(+c(f(i1,i5),v),+f(i7,i6),+u-(c(f(i1,i2),v)))","a(+c(f(i1,i5),v),+u-(c(f(i1,i4),v)))","a(+c(f(i1,i5),v),+u-(c(f(i1,i7),v)))","a(+c(f(i1,i5),v),+u-(c(f(i3,i7),v)))","a(+c(f(i1,i6),v),+c(f(i2,i9),v),-i3)","a(+c(f(i1,i6),v),+c(f(i4,i3),v),+u-(c(f(i9,i2),v)))","a(+c(f(i1,i6),v),+c(f(i7,i8),v),-f(i12,i11),-u-(i2))","a(+c(f(i1,i6),v),+c(f(i7,i9),v),+u-(f(i15,i8)),+u-(i3))","a(+c(f(i1,i6),v),+c(f(i8,i3),v),-c(i9,v),-u-(c(f(i1,i6),v)))","a(+c(f(i1,i6),v),+f(i11,i8),+u-(i6),-u-(c(f(i4,i9),v)))","a(+c(f(i1,i6),v),+u-(c(f(i10,i9),v)),-f(i2,i3))","a(+c(f(i1,i6),v),+u-(c(f(i4,i9),v)),-u-(i7))","a(+c(f(i1,i6),v),+u-(c(f(i8,i9),v)),-u-(i5))","a(+c(f(i1,i6),v),+u-(c(i5,v)))","a(+c(f(i1,i6),v),-c(f(i2,i3),v),-c(f(i3,i2),v))","a(+c(f(i1,i7),v),+c(f(i13,i5),v),+i15,-i15)","a(+c(f(i1,i7),v),+f(i15,i4),+u-(c(f(i15,i8),v)),-i10)","a(+c(f(i1,i8),v),+c(f(i9,i2),v),+i11,-u-(i4))","a(+c(f(i1,i8),v),+c(i8,v),-c(i9,v))","a(+c(f(i1,i8),v),+i6,-u-(c(f(i9,i4),v)))","a(+c(f(i1,i8),v),+u-(c(f(i9,i10),v)),-f(i2,i3),-f(i8,i5))","a(+c(f(i1,i8),v),+u-(i8),-c(f(i1,i6),v))","a(+c(f(i1,i8),v),-c(f(i1,i4),v))","a(+c(f(i1,i9),v),+u-(c(f(i7,i3),v)),-u-(c(f(i2,i9),v)))","a(+c(f(i1,i9),v),+u-(c(i3,v)),-c(f(i7,i6),v))","a(+c(f(i1,i9),v),-u-(c(f(i8,i9),v)))","a(+c(f(i10,i11),v),+f(i3,i10),+u-(f(i13,i12)))","a(+c(f(i10,i7),v),+c(f(i3,i4),v),+i4)","a(+c(f(i10,i7),v),+u-(c(f(i10,i7),v)),+u-(i16))","a(+c(f(i10,i9),v),+c(f(i7,i9),v),+f(i8,i5),-f(i17,i12))","a(+c(f(i10,i9),v),+c(i3,v),-c(i10,v),-c(i3,v))","a(+c(f(i10,i9),v),+f(i1,i5),+i9,+u-(c(f(i11,i12),v)))","a(+c(f(i10,i9),v),+u-(f(i4,i5)),-c(f(i1,i6),v))","a(+c(f(i10,i9),v),+u-(i10),-c(f(i10,i9),v))","a(+c(f(i10,i9),v),-c(f(i7,i4),v))","a(+c(f(i11,i10),v),+i10,-c(f(i11,i12),v),-f(i3,i4))","a(+c(f(i11,i10),v),+i7,-c(f(i11,i12),v),-u-(f(i7,i12)))","a(+c(f(i11,i10),v),+u-(c(f(i11,i10),v)),-i3)","a(+c(f(i11,i10),v),+u-(f(i1,i2)),-c(f(i5,i12),v))","a(+c(f(i11,i12),v),+c(f(i7,i4),v),+u-(c(f(i2,i3),v)),-u-(c(i10,v)))","a(+c(f(i11,i12),v),+c(i4,v),-u-(i10))","a(+c(f(i11,i12),v),+i1,-u-(c(f(i10,i3),v)),-u-(i12))","a(+c(f(i11,i12),v),+u-(f(i6,i7)),-c(f(i17,i10),v))","a(+c(f(i11,i3),v),+u-(c(f(i7,i10),v)),-i14,-u-(i14))","a(+c(f(i11,i6),v),+c(f(i7,i6),v),+u-(f(i13,i11)),-u-(f(i13,i11)))","a(+c(f(i11,i6),v),+f(i4,i5),+u-(c(f(i7,i8),v)))","a(+c(f(i11,i9),v),+u-(c(f(i2,i3),v)),-c(f(i14,i9),v))","a(+c(f(i12,i11),v),+c(f(i2,i3),v),-u-(i3))","a(+c(f(i12,i11),v),+c(f(i3,i5),v),+i2,+u-(f(i5,i4)))","a(+c(f(i12,i11),v),+c(i5,v),-f(i5,i8),-u-(f(i12,i5)))","a(+c(f(i12,i11),v),+f(i3,i4),+u-(c(i5,v)),-u-(i15))","a(+c(f(i12,i11),v),+u-(c(f(i8,i5),v)))","a(+c(f(i12,i11),v),+u-(c(i6,v)),+u-(i4),-f(i8,i9))","a(+c(f(i12,i11),v),+u-(f(i1,i12)),-c(f(i12,i11),v),-u-(f(i1,i12)))","a(+c(f(i12,i11),v),+u-(f(i4,i7)),-f(i7,i2),-u-(c(i4,v)))","a(+c(f(i12,i11),v),+u-(f(i9,i2)),-u-(c(f(i10,i11),v)),-u-(f(i11,i10)))","a(+c(f(i12,i5),v),+u-(c(f(i7,i4),v)))","a(+c(f(i12,i7),v),+c(f(i3,i5),v))","a(+c(f(i12,i7),v),+u-(f(i1,i12)),+u-(f(i1,i8)))","a(+c(f(i12,i7),v),-c(f(i11,i8),v))","a(+c(f(i13,i10),v),+c(f(i15,i2),v),-c(f(i1,i2),v),-u-(c(f(i7,i10),v)))","a(+c(f(i13,i12),v),+c(f(i5,i2),v),+f(i8,i9),+i5)","a(+c(f(i13,i4),v),+f(i10,i7),+f(i11,i7),-c(f(i11,i12),v))","a(+c(f(i13,i9),v),+c(f(i14,i3),v),+f(i3,i5),-u-(i9))","a(+c(f(i14,i11),v),+c(f(i3,i11),v),+u-(c(f(i12,i5),v)))","a(+c(f(i14,i11),v),+u-(c(i6,v)),+u-(f(i1,i10)),-u-(f(i1,i12)))","a(+c(f(i14,i3),v),+f(i10,i7),+u-(c(f(i7,i6),v)),+u-(f(i3,i7)))","a(+c(f(i14,i3),v),+u-(c(f(i11,i9),v)),+u-(f(i4,i5)),+u-(f(i6,i5)))","a(+c(f(i14,i3),v),+u-(c(i13,v)),-f(i1,i6),-u-(f(i1,i10)))","a(+c(f(i15,i4),v),-c(f(i18,i5),v))","a(+c(f(i15,i8),v),+c(i5,v),+u-(v),-u-(c(f(i3,i4),v)))","a(+c(f(i15,i8),v),+u-(c(f(i15,i8),v)),+u-(f(i5,i6)),-u-(f(i5,i6)))","a(+c(f(i15,i8),v),+u-(c(f(i16,i7),v)))","a(+c(f(i16,i11),v),+c(f(i17,i11),v),+f(i9,i7),+u-(f(i9,i7)))","a(+c(f(i16,i11),v),+c(i7,v),+u-(f(i1,i10)),-i7)","a(+c(f(i16,i3),v),+c(i12,v),+i14,-u-(i2))","a(+c(f(i16,i3),v),+f(i4,i11),+u-(c(f(i16,i3),v)),-f(i4,i11))","a(+c(f(i17,i10),v),+u-(c(f(i11,i12),v)),-u-(f(i5,i6)))","a(+c(f(i17,i2),v),-c(f(i15,i4),v),-c(f(i7,i8),v),-c(f(i7,i8),v))","a(+c(f(i2,i3),v),+f(i11,i12),-f(i11,i9))","a(+c(f(i2,i3),v),+f(i11,i6),+u-(f(i8,i9)),-u-(c(i17,v)))","a(+c(f(i2,i3),v),+f(i17,i12),+u-(f(i8,i9)))","a(+c(f(i2,i3),v),+f(i9,i10),+u-(f(i11,i6)))","a(+c(f(i2,i3),v),+u-(c(i5,v)),-u-(c(i5,v)))","a(+c(f(i2,i3),v),-c(f(i8,i9),v))","a(+c(f(i2,i3),v),-u-(c(f(i1,i3),v)))","a(+c(f(i2,i5),v),+u-(c(f(i4,i7),v)))","a(+c(f(i2,i5),v),-c(f(i3,i4),v))","a(+c(f(i2,i5),v),-c(f(i7,i6),v))","a(+c(f(i2,i5),v),-g(a(+i12,-c(f(i9,i2),v))))","a(+c(f(i2,i7),v),+i2,+u-(c(f(i4,i3),v)),-f(i12,i7))","a(+c(f(i2,i7),v),+u-(c(f(i13,i8),v)),-u-(c(f(i8,i7),v)))","a(+c(f(i2,i9),v),+c(f(i7,i3),v),+i8)","a(+c(f(i3,i10),v),+c(f(i7,i12),v),+f(i10,i9),+u-(i8))","a(+c(f(i3,i10),v),+f(i4,i9),+u-(f(i7,i6)))","a(+c(f(i3,i2),v),+c(f(i9,i8),v),-c(f(i5,i8),v))","a(+c(f(i3,i2),v),+u-(c(f(i8,i9),v)),+u-(f(i8,i7)),+u-(i3))","a(+c(f(i3,i2),v),+u-(c(f(i9,i8),v)),-c(f(i3,i8),v))","a(+c(f(i3,i2),v),+u-(f(i2,i5)),-c(f(i3,i2),v),-u-(f(i2,i5)))","a(+c(f(i3,i2),v),-u-(c(f(i3,i4),v)),-u-(c(i7,v)),-u-(c(i8,v)))","a(+c(f(i3,i2),v),-u-(c(i11,v)))","a(+c(f(i3,i4),v),+c(f(i7,i2),v),+c(i2,v))","a(+c(f(i3,i4),v),+c(i2,v),-u-(c(f(i9,i8),v)))","a(+c(f(i3,i4),v),+c(i3,v),+u-(c(f(i7,i6),v)))","a(+c(f(i3,i4),v),+f(i13,i12),-c(f(i5,i6),v))","a(+c(f(i3,i4),v),+f(i8,i7),+u-(i9),-u-(c(i4,v)))","a(+c(f(i3,i4),v),+g(a(+i1,-c(f(i1,i3),v))))","a(+c(f(i3,i4),v),+u-(c(f(i1,i10),v)),-u-(f(i13,i12)))","a(+c(f(i3,i4),v),+u-(c(f(i1,i3),v)))","a(+c(f(i3,i4),v),+u-(c(f(i13,i4),v)),-u-(c(f(i14,i9),v)))","a(+c(f(i3,i4),v),+u-(c(f(i9,i8),v)),-u-(c(f(i11,i8),v)))","a(+c(f(i3,i4),v),+u-(g(a(+c(f(i2,i3),v),-i2))))","a(+c(f(i3,i4),v),-c(f(i1,i8),v))","a(+c(f(i3,i5),v),+f(i7,i6),+u-(c(f(i3,i7),v)))","a(+c(f(i3,i5),v),-g(a(+c(f(i7,i5),v),-i10)))","a(+c(f(i3,i7),v),+u-(c(i6,v)))","a(+c(f(i3,i8),v),+u-(c(f(i1,i10),v)),-i13,-u-(f(i12,i5)))","a(+c(f(i3,i8),v),+u-(c(f(i5,i4),v)),+u-(c(f(i9,i8),v)))","a(+c(f(i3,i8),v),+u-(c(f(i9,i8),v)),-u-(c(f(i7,i4),v)))","a(+c(f(i3,i8),v),+u-(i8),-u-(c(f(i7,i12),v)),-u-(i14))","a(+c(f(i3,i8),v),-i7,-u-(c(f(i1,i6),v)))","a(+c(f(i4,i11),v),-u-(c(f(i1,i2),v)))","a(+c(f(i4,i3),v),+i3,-c(f(i3,i4),v),-u-(f(i1,i2)))","a(+c(f(i4,i3),v),+i7,+u-(c(f(i4,i3),v)),+u-(i4))","a(+c(f(i4,i3),v),+u-(c(f(i12,i11),v)))","a(+c(f(i4,i3),v),+u-(c(f(i5,i8),v)),-f(i4,i9))","a(+c(f(i4,i5),v),+c(f(i8,i7),v),-c(f(i8,i5),v))","a(+c(f(i4,i5),v),+f(i3,i2),+u-(c(i6,v)),+u-(f(i2,i3)))","a(+c(f(i4,i5),v),+u-(c(f(i2,i7),v)))","a(+c(f(i4,i7),v),+f(i13,i12),+u-(f(i5,i8)))","a(+c(f(i4,i9),v),+i11,+i5,-c(f(i5,i6),v))","a(+c(f(i4,i9),v),+i3,-u-(c(f(i5,i9),v)),-u-(i5))","a(+c(f(i4,i9),v),+u-(c(f(i1,i12),v)),+u-(i11))","a(+c(f(i4,i9),v),+u-(c(f(i10,i3),v)),+u-(c(f(i10,i9),v)))","a(+c(f(i4,i9),v),+u-(c(f(i7,i6),v)),+u-(c(i3,v)))","a(+c(f(i4,i9),v),-u-(c(f(i1,i2),v)))","a(+c(f(i4,i9),v),-u-(c(f(i2,i5),v)))","a(+c(f(i5,i11),v),+u-(c(f(i15,i11),v)),-u-(c(f(i5,i4),v)))","a(+c(f(i5,i12),v),+f(i2,i5),+u-(c(f(i11,i6),v)),+u-(f(i2,i5)))","a(+c(f(i5,i2),v),+f(i7,i6),+i3,-u-(c(f(i9,i8),v)))","a(+c(f(i5,i2),v),+g(a(+c(f(i4,i5),v),-i3)),-g(a(+c(i2,v),+i1)))","a(+c(f(i5,i2),v),+u-(c(f(i5,i2),v)),-u-(i7))","a(+c(f(i5,i2),v),+u-(c(f(i5,i3),v)),-c(f(i5,i6),v))","a(+c(f(i5,i3),v),+f(i5,i8),+u-(c(f(i2,i9),v)),+u-(f(i5,i8)))","a(+c(f(i5,i4),v),+f(i1,i4),+u-(f(i1,i6)))","a(+c(f(i5,i4),v),+f(i12,i11),+f(i3,i5),+u-(c(i17,v)))","a(+c(f(i5,i4),v),+f(i3,i10),+u-(c(i19,v)),+u-(f(i5,i6)))","a(+c(f(i5,i4),v),+u-(f(i3,i5)),-c(f(i5,i6),v),-u-(i3))","a(+c(f(i5,i4),v),+u-(g(a(+c(f(i1,i2),v),-i10))))","a(+c(f(i5,i4),v),-u-(c(f(i3,i4),v)))","a(+c(f(i5,i6),v),+c(i6,v))","a(+c(f(i5,i6),v),+i1,+i4,-u-(c(f(i1,i6),v)))","a(+c(f(i5,i6),v),+i10,-c(f(i7,i10),v))","a(+c(f(i5,i6),v),+i12,+u-(i8),-c(f(i3,i8),v))","a(+c(f(i5,i6),v),+i16,+i2,+u-(c(f(i7,i8),v)))","a(+c(f(i5,i6),v),+u-(c(f(i14,i9),v)),+u-(f(i2,i3)))","a(+c(f(i5,i6),v),+u-(c(f(i3,i8),v)),-u-(f(i8,i3)))","a(+c(f(i5,i6),v),+u-(c(f(i5,i6),v)),+u-(f(i9,i5)),-u-(f(i9,i5)))","a(+c(f(i5,i6),v),-c(f(i1,i6),v),-c(f(i8,i3),v))","a(+c(f(i5,i6),v),-c(i4,v),-u-(c(f(i9,i8),v)))","a(+c(f(i5,i6),v),-u-(c(f(i1,i6),v)))","a(+c(f(i5,i7),v),+i7,+u-(c(i9,v)),+u-(i7))","a(+c(f(i5,i8),v),+f(i3,i4),+u-(c(f(i7,i6),v)))","a(+c(f(i5,i9),v),+f(i8,i9),-c(f(i17,i12),v))","a(+c(f(i6,i5),v),-c(f(i3,i4),v))","a(+c(f(i6,i5),v),-c(f(i6,i5),v),-u-(i5))","a(+c(f(i6,i5),v),-u-(c(f(i7,i10),v)),-u-(f(i17,i2)),-u-(i6))","a(+c(f(i6,i7),v),+f(i12,i7),+u-(f(i5,i2)),-u-(c(i3,v)))","a(+c(f(i6,i7),v),+u-(c(f(i1,i2),v)))","a(+c(f(i6,i7),v),+u-(c(f(i1,i3),v)))","a(+c(f(i6,i7),v),-u-(c(f(i8,i7),v)))","a(+c(f(i7,i10),v),+u-(c(f(i5,i2),v)),-c(f(i6,i5),v))","a(+c(f(i7,i12),v),+u-(c(f(i4,i9),v)),-u-(f(i9,i4)))","a(+c(f(i7,i12),v),+u-(c(f(i9,i10),v)),-i1)","a(+c(f(i7,i2),v),+u-(c(f(i3,i10),v)),+u-(c(f(i6,i5),v)))","a(+c(f(i7,i2),v),+u-(c(f(i8,i3),v)),-u-(c(f(i1,i6),v)))","a(+c(f(i7,i2),v),-c(f(i1,i8),v),-c(f(i3,i8),v))","a(+c(f(i7,i3),v),-u-(c(f(i8,i9),v)),-u-(v))","a(+c(f(i7,i4),v),+c(f(i7,i8),v),+u-(c(f(i5,i8),v)))","a(+c(f(i7,i4),v),+c(i5,v))","a(+c(f(i7,i4),v),+u-(c(f(i7,i4),v)),-f(i7,i8),-u-(f(i7,i8)))","a(+c(f(i7,i4),v),-u-(c(f(i1,i4),v)))","a(+c(f(i7,i5),v),+u-(c(f(i2,i3),v)),-f(i1,i8))","a(+c(f(i7,i6),v),+c(i5,v),+f(i6,i7),-f(i1,i3))","a(+c(f(i7,i6),v),+g(a(+c(f(i5,i6),v),+i7)))","a(+c(f(i7,i6),v),+u-(c(f(i7,i6),v)),+u-(i9))","a(+c(f(i7,i6),v),+u-(c(f(i7,i6),v)),-f(i2,i7),-u-(f(i2,i7)))","a(+c(f(i7,i6),v),+u-(c(f(i9,i2),v)),-c(f(i2,i3),v))","a(+c(f(i7,i6),v),+u-(c(i3,v)),-c(f(i1,i4),v))","a(+c(f(i7,i6),v),+u-(f(i4,i7)),-c(f(i1,i4),v))","a(+c(f(i7,i6),v),-c(f(i7,i6),v),-u-(i4))","a(+c(f(i7,i8),v),+u-(f(i16,i3)),-c(f(i9,i10),v))","a(+c(f(i7,i9),v),+c(f(i8,i3),v),+i9)","a(+c(f(i7,i9),v),+f(i12,i7),+i6,-u-(c(f(i4,i3),v)))","a(+c(f(i7,i9),v),+u-(c(f(i7,i4),v)))","a(+c(f(i7,i9),v),-u-(c(f(i2,i9),v)))","a(+c(f(i8,i11),v),-c(f(i2,i3),v))","a(+c(f(i8,i3),v),+f(i1,i2),+f(i18,i11),-c(i16,v))","a(+c(f(i8,i3),v),+u-(c(f(i1,i6),v)),-c(f(i1,i2),v))","a(+c(f(i8,i3),v),-u-(c(f(i1,i3),v)))","a(+c(f(i8,i5),v),+i1,-c(f(i8,i5),v))","a(+c(f(i8,i5),v),+u-(c(f(i12,i7),v)))","a(+c(f(i8,i9),v),+c(i5,v))","a(+c(f(i8,i9),v),+c(i9,v))","a(+c(f(i8,i9),v),+f(i13,i10),+u-(f(i7,i12)),-u-(c(i7,v)))","a(+c(f(i8,i9),v),+u-(c(f(i1,i4),v)))","a(+c(f(i9,i10),v),+f(i10,i9),-c(f(i1,i6),v),-i3)","a(+c(f(i9,i10),v),+f(i5,i6),+u-(f(i13,i10)))","a(+c(f(i9,i10),v),+i9,-u-(c(i2,v)))","a(+c(f(i9,i10),v),+u-(c(f(i5,i8),v)),+u-(f(i13,i10)),+u-(i7))","a(+c(f(i9,i10),v),+u-(c(f(i7,i8),v)),+u-(i5))","a(+c(f(i9,i2),v),-u-(c(i2,v)))","a(+c(f(i9,i4),v),+u-(c(f(i1,i6),v)),-u-(c(i2,v)))","a(+c(f(i9,i4),v),+u-(c(f(i9,i4),v)),+u-(f(i5,i6)),-u-(f(i5,i6)))","a(+c(f(i9,i4),v),+u-(f(i2,i3)),-u-(c(f(i1,i2),v)),-u-(f(i2,i3)))","a(+c(f(i9,i4),v),-c(f(i4,i3),v),-u-(c(f(i1,i12),v)))","a(+c(f(i9,i5),v),+f(i1,i2),+f(i4,i9),+u-(c(i6,v)))","a(+c(f(i9,i5),v),+i5,+u-(c(f(i15,i8),v)),-f(i1,i5))","a(+c(f(i9,i7),v),+u-(c(f(i9,i7),v)),-u-(i9))","a(+c(f(i9,i7),v),+u-(f(i1,i4)),-u-(c(f(i12,i7),v)),-u-(f(i15,i8)))","a(+c(f(i9,i8),v),+u-(c(f(i2,i3),v)))","a(+c(f(i9,i8),v),-c(f(i8,i7),v))","a(+c(i10,v),+c(i14,v),+i15)","a(+c(i10,v),+c(i14,v),+u-(c(i5,v)),-c(i12,v))","a(+c(i10,v),+c(i2,v),+v)","a(+c(i10,v),+f(i1,i2),-c(i11,v),-f(i14,i3))","a(+c(i10,v),+i1,-c(i17,v),-i15)","a(+c(i10,v),+i13,-i15)","a(+c(i10,v),+i17,-c(i17,v))","a(+c(i10,v),+i2,+u-(c(i13,v)),-i10)","a(+c(i10,v),+i5,-i20)","a(+c(i10,v),+i6,+u-(c(i5,v)))","a(+c(i10,v),+m(g(a(+c(i13,v),-i5)),u-(i8)),-i13)","a(+c(i10,v),+m(g(a(-c(i3,v),-i1)),u-(i5)))","a(+c(i10,v),+u-(c(i4,v)),-i1)","a(+c(i10,v),+u-(g(a(+c(i10,v),-i11))),-g(a(+c(i5,v),-i9)))","a(+c(i10,v),+u-(i1),-c(i11,v),-i15)","a(+c(i10,v),+u-(i5),-c(i9,v),-i8)","a(+c(i10,v),+u-(v),-v)","a(+c(i10,v),-c(i5,v))","a(+c(i10,v),-c(i9,v))","a(+c(i10,v),-g(a(+i12,-c(i4,v))))","a(+c(i11,v),+c(i12,v),-c(i14,v))","a(+c(i11,v),+c(i13,v),+i15,+i5)","a(+c(i11,v),+c(i15,v),+c(i20,v))","a(+c(i11,v),+c(i15,v),-c(i11,v),-c(i14,v))","a(+c(i11,v),+c(i8,v),+i17,+i20)","a(+c(i11,v),+f(i10,i3),+u-(f(i6,i7)),-u-(c(f(i15,i4),v)))","a(+c(i11,v),+g(a(+c(i4,v),-f(i1,i3))),+g(a(+c(i6,v),+i2)))","a(+c(i11,v),+i14,-i10)","a(+c(i11,v),+i16,+u-(i14))","a(+c(i11,v),+i17,+i18,+v)","a(+c(i11,v),+i3,-i3)","a(+c(i11,v),+i7,+v,-i7)","a(+c(i11,v),+i8,+u-(c(i5,v)),-i8)","a(+c(i11,v),+i8,+u-(i15))","a(+c(i11,v),+u-(c(i9,v)),-u-(c(f(i4,i3),v)),-u-(c(f(i5,i12),v)))","a(+c(i11,v),+u-(g(a(+i7,-c(i12,v)))))","a(+c(i11,v),+u-(i20),-c(i18,v),-i20)","a(+c(i11,v),-c(i14,v),-i16)","a(+c(i12,v),+c(i12,v),+u-(c(i13,v)),-c(i11,v))","a(+c(i12,v),+c(i14,v),+i12)","a(+c(i12,v),+c(i14,v),+i12,-i16)","a(+c(i12,v),+c(i14,v),+i13,+i16)","a(+c(i12,v),+c(i17,v),+i10,+u-(i20))","a(+c(i12,v),+c(i18,v),+c(i20,v),-c(i19,v))","a(+c(i12,v),+c(i2,v),+c(i6,v))","a(+c(i12,v),+c(i20,v),-i13,-i13)","a(+c(i12,v),+c(i3,v),+u-(c(i6,v)))","a(+c(i12,v),+c(i4,v),+i6,-i7)","a(+c(i12,v),+c(i7,v),+i20,+u-(i18))","a(+c(i12,v),+c(i8,v),+f(i8,i9),-u-(f(i8,i3)))","a(+c(i12,v),+c(i9,v),+i1,+i7)","a(+c(i12,v),+c(i9,v),+v,-c(i7,v))","a(+c(i12,v),+f(i17,i6),-c(i11,v),-u-(f(i1,i4)))","a(+c(i12,v),+g(a(+i5,-c(i12,v))),-i6)","a(+c(i12,v),+i10,+i13,-c(i16,v))","a(+c(i12,v),+i15,+u-(i14),-c(i13,v))","a(+c(i12,v),+i16,+u-(i2))","a(+c(i12,v),+i17,-c(i13,v),-i12)","a(+c(i12,v),+i2,+i3,+u-(c(i8,v)))","a(+c(i12,v),+i2,+i3,+v)","a(+c(i12,v),+m(g(a(+c(i3,v),-i3)),u-(i4)))","a(+c(i12,v),+u-(c(f(i8,i7),v)),-f(i1,i8),-u-(f(i7,i10)))","a(+c(i12,v),+u-(c(i14,v)),-c(i13,v))","a(+c(i12,v),+u-(c(i15,v)),-c(i11,v))","a(+c(i12,v),+u-(c(i2,v)))","a(+c(i12,v),+u-(c(i3,v)))","a(+c(i12,v),+u-(g(a(+i12,-c(i5,v)))))","a(+c(i12,v),+u-(g(a(-c(i4,v),-i12))))","a(+c(i12,v),-g(a(+c(i11,v),-i11)),-i6)","a(+c(i12,v),-g(a(-c(i9,v),-i13)))","a(+c(i13,v),+c(i15,v),+i10,+i13)","a(+c(i13,v),+c(i16,v),+i15,+i3)","a(+c(i13,v),+c(i17,v),+c(i2,v),-c(i18,v))","a(+c(i13,v),+c(i18,v),+i18,+i8)","a(+c(i13,v),+c(i20,v),-i9)","a(+c(i13,v),+g(a(-c(i14,v),-i1)))","a(+c(i13,v),+i10,+i15,-c(i11,v))","a(+c(i13,v),+i12,+u-(c(i15,v)))","a(+c(i13,v),+i13,-c(i7,v),-i11)","a(+c(i13,v),+i16,+i16,-c(i8,v))","a(+c(i13,v),+i2,+u-(i10),-c(i14,v))","a(+c(i13,v),+i5,-i13)","a(+c(i13,v),+i6,-c(i13,v),-i11)","a(+c(i13,v),+m(g(a(-c(i2,v),-i5)),u-(i11)))","a(+c(i13,v),+q(g(a(-c(i4,v),-i4)),i2))","a(+c(i14,v),+c(i14,v),+i10,+u-(i15))","a(+c(i14,v),+c(i14,v),+i4,-i7)","a(+c(i14,v),+c(i16,v),+i8,-i14)","a(+c(i14,v),+c(i19,v),+i13,+i17)","a(+c(i14,v),+c(i20,v),+i1,+i14)","a(+c(i14,v),+f(i12,i7),+u-(c(i15,v)),+u-(f(i1,i8)))","a(+c(i14,v),+g(a(-c(i14,v),-i4)),+u-(g(a(+i1,-c(i2,v)))))","a(+c(i14,v),+i1,+i16)","a(+c(i14,v),+i11,+u-(c(i13,v)))","a(+c(i14,v),+i12,+i13,-c(i15,v))","a(+c(i14,v),+i14,-c(i14,v),-i14)","a(+c(i14,v),+i15,+u-(c(i14,v)))","a(+c(i14,v),+i17,+i17,+u-(c(i14,v)))","a(+c(i14,v),+m(g(a(+v,-i13)),u-(i4)))","a(+c(i14,v),+q(g(a(-c(i13,v),-i8)),i2))","a(+c(i14,v),+u-(c(i9,v)))","a(+c(i14,v),-c(f(i4,i5),v),-f(i16,i9),-i7)","a(+c(i14,v),-c(i12,v),-c(i15,v))","a(+c(i14,v),-u-(c(i2,v)))","a(+c(i14,v),-u-(c(i7,v)))","a(+c(i15,v),+c(i4,v),-i13)","a(+c(i15,v),+i10,+i10,-v)","a(+c(i15,v),+i10,-c(i11,v))","a(+c(i15,v),+i11,-c(i12,v),-i11)","a(+c(i15,v),+i12,+i15,-c(i12,v))","a(+c(i15,v),+i12,+u-(c(i13,v)),-i12)","a(+c(i15,v),+i14,+u-(c(i14,v)))","a(+c(i15,v),+i20,-i10)","a(+c(i15,v),+i8,+u-(c(i14,v)),-i11)","a(+c(i15,v),+m(g(a(+c(i7,v),-i13)),u-(i5)))","a(+c(i15,v),+u-(g(a(-c(i8,v),-i14))))","a(+c(i15,v),-c(i10,v))","a(+c(i15,v),-c(i11,v),-i10,-i8)","a(+c(i15,v),-c(i11,v),-i2)","a(+c(i15,v),-g(a(+c(i15,v),+i2)))","a(+c(i16,v),+i10,+i8)","a(+c(i16,v),+i10,-c(i7,v),-i15)","a(+c(i16,v),+i11,-c(i17,v),-i17)","a(+c(i16,v),+i12,-c(i11,v),-i7)","a(+c(i16,v),+i14,+u-(i14),-c(i14,v))","a(+c(i16,v),+i15,+i16,-c(i16,v))","a(+c(i16,v),+i17,-c(i8,v),-i17)","a(+c(i16,v),+i19,-c(i16,v),-i19)","a(+c(i16,v),+i19,-c(i18,v),-i10)","a(+c(i16,v),+i7,-c(i16,v),-i16)","a(+c(i16,v),+u-(c(i11,v)),-c(i13,v),-c(i14,v))","a(+c(i16,v),+u-(c(i16,v)))","a(+c(i16,v),+u-(i13),-c(i8,v),-i14)","a(+c(i16,v),+u-(i14),-c(i18,v),-i1)","a(+c(i16,v),+u-(i16),-c(i7,v),-i12)","a(+c(i16,v),+u-(i5),-c(i12,v),-i16)","a(+c(i16,v),-c(i20,v),-i10)","a(+c(i16,v),-c(i7,v),-i11,-i15)","a(+c(i16,v),-u-(c(i17,v)))","a(+c(i17,v),+c(i18,v),-i20,-i8)","a(+c(i17,v),+c(i19,v),+i3,+u-(i20))","a(+c(i17,v),+c(i19,v),-i13)","a(+c(i17,v),+c(i20,v),+i13,+i3)","a(+c(i17,v),+c(i3,v),+i17,-i1)","a(+c(i17,v),+c(i3,v),-i17)","a(+c(i17,v),+c(i8,v),+i1,+u-(i17))","a(+c(i17,v),+i18,+i19,-c(i2,v))","a(+c(i17,v),+i18,+u-(c(i3,v)),-i12)","a(+c(i17,v),+i3,-c(i17,v),-i14)","a(+c(i17,v),+u-(c(i14,v)),-i20,-i3)","a(+c(i17,v),+u-(c(i16,v)),-c(i4,v))","a(+c(i17,v),+u-(c(i18,v)),-i11,-i5)","a(+c(i17,v),+u-(i17),-c(i17,v),-i10)","a(+c(i17,v),-c(i12,v))","a(+c(i18,v),+i12,+u-(c(i16,v)),-i18)","a(+c(i18,v),+i15,+u-(i20),-c(i17,v))","a(+c(i18,v),+i19,+u-(i18))","a(+c(i18,v),+i5,+u-(i14),-c(i12,v))","a(+c(i18,v),+i6,+u-(c(i18,v)),-i6)","a(+c(i18,v),+u-(c(i15,v)))","a(+c(i18,v),+u-(i9),-c(i17,v),-i15)","a(+c(i19,v),+c(i19,v),+i15,+i20)","a(+c(i19,v),+c(i20,v),+i5,+i9)","a(+c(i19,v),+c(i4,v),+i20,+i7)","a(+c(i19,v),+i10,-c(i18,v))","a(+c(i19,v),+i17,-c(i16,v),-i6)","a(+c(i19,v),+u-(c(i20,v)),-c(i17,v),-c(i17,v))","a(+c(i19,v),+u-(c(i9,v)),-i19,-i19)","a(+c(i19,v),-c(i14,v),-i9)","a(+c(i19,v),-c(i18,v),-i18,-i20)","a(+c(i2,v),+c(i4,v),+i3)","a(+c(i2,v),+c(i6,v),+u-(i2),-i11)","a(+c(i2,v),+c(i7,v))","a(+c(i2,v),+c(i7,v),+f(i5,i6),+f(i7,i2))","a(+c(i2,v),+c(i9,v),-c(i2,v))","a(+c(i2,v),+g(a(+i2,-c(i6,v))),+u-(f(i2,i3)))","a(+c(i2,v),+g(a(+i3,-v)),+u-(c(i9,v)))","a(+c(i2,v),+g(a(+i6,-c(i7,v))),+i8)","a(+c(i2,v),+g(a(+i7,-c(i6,v))))","a(+c(i2,v),+i1,-g(a(+c(i8,v),-i6)))","a(+c(i2,v),+i1,-i8)","a(+c(i2,v),+i10,+i3,+v)","a(+c(i2,v),+i19,-c(i13,v),-i19)","a(+c(i2,v),+i3,+i4,-v)","a(+c(i2,v),+i3,+i9,-c(i12,v))","a(+c(i2,v),+m(g(a(+c(i10,v),-i4)),i3))","a(+c(i2,v),+m(g(a(+c(i3,v),-i2)),u-(i4)))","a(+c(i2,v),+m(g(a(+c(i4,v),-i4)),u-(i10)))","a(+c(i2,v),+m(g(a(-i3,-v)),u-(i8)),-i8)","a(+c(i2,v),+u-(c(f(i4,i7),v)))","a(+c(i2,v),+u-(c(i4,v)),-c(i2,v),-c(i7,v))","a(+c(i2,v),+u-(c(i7,v)))","a(+c(i2,v),+u-(c(i7,v)),-c(i6,v))","a(+c(i2,v),+u-(c(i8,v)),-c(i7,v))","a(+c(i2,v),+u-(c(i8,v)),-c(i8,v))","a(+c(i2,v),+u-(c(i8,v)),-i6)","a(+c(i2,v),+u-(f(i5,i8)),-f(i1,i6))","a(+c(i2,v),+u-(g(a(+c(i4,v),-i8))))","a(+c(i2,v),+u-(i3),-i2)","a(+c(i2,v),+u-(i9),-c(i4,v),-i11)","a(+c(i2,v),+u-(v))","a(+c(i2,v),-c(i14,v),-i10,-i16)","a(+c(i2,v),-c(i5,v),-c(i8,v))","a(+c(i2,v),-c(i6,v),-c(i9,v))","a(+c(i2,v),-g(a(+c(i10,v),+i8)))","a(+c(i2,v),-u-(c(f(i8,i9),v)))","a(+c(i2,v),-u-(c(i6,v)))","a(+c(i20,v),+i11,-c(i20,v),-i11)","a(+c(i20,v),+i11,-c(i20,v),-i19)","a(+c(i20,v),+i12,+u-(i19))","a(+c(i20,v),+i17,+i19,-c(i10,v))","a(+c(i20,v),+u-(c(i13,v)),-c(i19,v))","a(+c(i20,v),+u-(c(i18,v)),-c(i3,v))","a(+c(i20,v),+u-(c(i19,v)),-c(i2,v))","a(+c(i3,v),+c(i3,v),+i6,-i1)","a(+c(i3,v),+c(i6,v),+i1,-i9)","a(+c(i3,v),+c(i6,v),+i8,+u-(i5))","a(+c(i3,v),+c(i6,v),+u-(c(i8,v)))","a(+c(i3,v),+c(i6,v),-i2)","a(+c(i3,v),+c(i7,v),+u-(c(i5,v)),-c(i10,v))","a(+c(i3,v),+c(i8,v),+c(i9,v))","a(+c(i3,v),+c(i8,v),+c(i9,v),+v)","a(+c(i3,v),+c(i9,v))","a(+c(i3,v),+c(i9,v),+f(i11,i8),+f(i3,i4))","a(+c(i3,v),+f(i2,i3),-f(i6,i7))","a(+c(i3,v),+f(i5,i3),+u-(c(i4,v)),-f(i4,i7))","a(+c(i3,v),+g(a(-c(i4,v),-i14)),+u-(g(a(+i13,-c(i9,v)))))","a(+c(i3,v),+g(a(-i1,-v)))","a(+c(i3,v),+g(a(-i3,-v)))","a(+c(i3,v),+i11,-i19)","a(+c(i3,v),+i19,+u-(i4),-c(i19,v))","a(+c(i3,v),+i7,-c(i4,v),-i5)","a(+c(i3,v),+m(g(a(+i14,-c(i3,v))),i6),-i11)","a(+c(i3,v),+q(g(a(+c(i4,v),-i9)),i3))","a(+c(i3,v),+q(g(a(+c(i6,v),-i6)),u-(i6)))","a(+c(i3,v),+u-(c(f(i2,i7),v)))","a(+c(i3,v),+u-(c(f(i8,i7),v)),+u-(f(i1,i6)),-u-(f(i1,i5)))","a(+c(i3,v),+u-(c(i20,v)),-c(i16,v),-c(i17,v))","a(+c(i3,v),+u-(c(i4,v)),-u-(c(f(i1,i3),v)))","a(+c(i3,v),+u-(c(i5,v)))","a(+c(i3,v),+u-(g(a(+c(i2,v),-i3))),-i10)","a(+c(i3,v),+u-(g(a(+c(i3,v),-i2))))","a(+c(i3,v),+u-(i10),-c(i2,v),-i6)","a(+c(i3,v),+u-(i7),-c(i3,v),-i3)","a(+c(i3,v),-c(i3,v),-i10)","a(+c(i3,v),-c(i5,v),-c(i9,v))","a(+c(i3,v),-c(i6,v))","a(+c(i3,v),-c(i6,v),-i10,-i8)","a(+c(i3,v),-u-(c(i10,v)))","a(+c(i3,v),-u-(c(i5,v)))","a(+c(i3,v),-u-(v))","a(+c(i4,v),+c(i5,v),+c(i8,v))","a(+c(i4,v),+c(i6,v),+i3,+i4)","a(+c(i4,v),+c(i7,v),+i2,+i6)","a(+c(i4,v),+c(i7,v),+u-(c(i11,v)))","a(+c(i4,v),+c(i7,v),+u-(c(i9,v)))","a(+c(i4,v),+c(i7,v),-v)","a(+c(i4,v),+c(i8,v),+i11,+i4)","a(+c(i4,v),+c(i9,v),+i5,+i8)","a(+c(i4,v),+c(i9,v),+i8,-i5)","a(+c(i4,v),+c(i9,v),-c(i2,v))","a(+c(i4,v),+f(i2,i9),+u-(c(f(i12,i7),v)),+u-(f(i5,i12)))","a(+c(i4,v),+g(a(+i1,-c(i8,v))))","a(+c(i4,v),+g(a(+i11,-c(i2,v))),+g(a(-c(i3,v),-i7)))","a(+c(i4,v),+g(a(+i3,+v)),+u-(i6))","a(+c(i4,v),+i1,-c(i4,v),-i1)","a(+c(i4,v),+i11,-c(i9,v))","a(+c(i4,v),+i2,+u-(c(i10,v)))","a(+c(i4,v),+i5,-c(i2,v),-i7)","a(+c(i4,v),+i6,+i8,-c(i11,v))","a(+c(i4,v),+i7,+u-(c(i12,v)),-i5)","a(+c(i4,v),+i8,+u-(c(i4,v)))","a(+c(i4,v),+i9,+u-(i5),+v)","a(+c(i4,v),+m(g(a(+c(i4,v),+i6)),u-(i5)))","a(+c(i4,v),+m(g(a(+i4,-c(i3,v))),u-(i9)),-i7)","a(+c(i4,v),+q(g(a(-c(i14,v),-i11)),i5))","a(+c(i4,v),+u-(c(i2,v)),-c(i3,v),-c(i9,v))","a(+c(i4,v),+u-(c(i2,v)),-i7)","a(+c(i4,v),+u-(c(i4,v)))","a(+c(i4,v),+u-(c(i4,v)),-i1)","a(+c(i4,v),+u-(c(i4,v)),-i5)","a(+c(i4,v),+u-(c(i7,v)))","a(+c(i4,v),+u-(c(i8,v)),+v)","a(+c(i4,v),+u-(c(i8,v)),-c(i12,v),-c(i3,v))","a(+c(i4,v),+u-(g(a(+i1,-c(i6,v)))))","a(+c(i4,v),+u-(g(a(+i8,+v))))","a(+c(i4,v),+u-(i4),-c(i2,v),-i11)","a(+c(i4,v),+u-(i9),-c(i4,v),-u-(f(i17,i9)))","a(+c(i4,v),+u-(v))","a(+c(i4,v),+v)","a(+c(i4,v),+v,-i8)","a(+c(i4,v),-c(i10,v),-i5)","a(+c(i4,v),-c(i2,v),-g(a(+c(i9,v),-i4)))","a(+c(i4,v),-c(i8,v))","a(+c(i4,v),-g(a(+i5,-c(i9,v))))","a(+c(i5,v),+c(i5,v),+u-(i3),-g(a(-c(i8,v),-i3)))","a(+c(i5,v),+c(i7,v),+i6,+i8)","a(+c(i5,v),+c(i7,v),-i12)","a(+c(i5,v),+c(i8,v),+i11,-i6)","a(+c(i5,v),+c(i8,v),-g(a(+c(i6,v),+i4)))","a(+c(i5,v),+c(i9,v),+u-(i10),-i8)","a(+c(i5,v),+g(a(-c(i4,v),-i5)))","a(+c(i5,v),+g(a(-c(i5,v),-i3)))","a(+c(i5,v),+i1,+m(g(a(+c(i15,v),-i13)),u-(i4)))","a(+c(i5,v),+i12,+i9,-c(i6,v))","a(+c(i5,v),+i14,+i16,-c(i12,v))","a(+c(i5,v),+i2,+i9,+u-(c(i7,v)))","a(+c(i5,v),+i2,+m(g(a(+i2,-c(i2,v))),i6))","a(+c(i5,v),+i4,-c(f(i5,i6),v),-u-(f(i9,i8)))","a(+c(i5,v),+i8,+m(g(a(+c(i13,v),-i15)),u-(f(i2,i5))))","a(+c(i5,v),+i8,-c(i5,v),-i8)","a(+c(i5,v),+i9,-c(i7,v),-i1)","a(+c(i5,v),+m(g(a(+c(i4,v),-i2)),i8))","a(+c(i5,v),+m(g(a(+i4,-v)),i2))","a(+c(i5,v),+u-(c(i2,v)),-i6)","a(+c(i5,v),+u-(c(i3,v)),-c(i9,v))","a(+c(i5,v),+u-(c(i5,v)),-i10,-i3)","a(+c(i5,v),+u-(c(i6,v)))","a(+c(i5,v),+u-(c(i6,v)),-g(a(+c(i8,v),-i1)))","a(+c(i5,v),+u-(g(a(+i1,+v))))","a(+c(i5,v),+u-(g(a(+i4,-c(i6,v)))))","a(+c(i5,v),+u-(g(a(-c(i7,v),-i10))))","a(+c(i5,v),+u-(i18),-c(i18,v),-i14)","a(+c(i5,v),+u-(v))","a(+c(i5,v),+v)","a(+c(i5,v),-c(i12,v),-c(i4,v))","a(+c(i5,v),-c(i12,v),-c(i7,v))","a(+c(i5,v),-c(i2,v))","a(+c(i5,v),-c(i2,v),-c(i6,v),-c(i6,v))","a(+c(i5,v),-c(i9,v),-i4)","a(+c(i5,v),-u-(c(i8,v)))","a(+c(i6,v),+c(i7,v),+i5)","a(+c(i6,v),+c(i8,v),+v)","a(+c(i6,v),+f(i8,i9),-f(i11,i6),-u-(c(f(i3,i5),v)))","a(+c(i6,v),+g(a(+c(i5,v),+i4)),-g(a(+i5,-c(i4,v))))","a(+c(i6,v),+i10,-i7)","a(+c(i6,v),+i12,+i5,-c(i8,v))","a(+c(i6,v),+i12,+v,-i9)","a(+c(i6,v),+i13,+u-(c(i16,v)))","a(+c(i6,v),+i2,+v)","a(+c(i6,v),+i2,+v,-i7)","a(+c(i6,v),+i3,+u-(i3),-c(f(i5,i8),v))","a(+c(i6,v),+i3,-c(i4,v),-i8)","a(+c(i6,v),+i4,+m(g(a(-c(i9,v),-i2)),i2))","a(+c(i6,v),+i6,+u-(i12),-c(i6,v))","a(+c(i6,v),+i8,-v)","a(+c(i6,v),+m(g(a(+c(i6,v),-i5)),u-(i6)))","a(+c(i6,v),+m(g(a(+i1,+v)),i5),-i9)","a(+c(i6,v),+q(g(a(+c(i8,v),-i4)),u-(i8)))","a(+c(i6,v),+q(g(a(+i7,-c(i8,v))),i8))","a(+c(i6,v),+u-(c(f(i2,i9),v)),+u-(f(i15,i8)),-u-(f(i11,i12)))","a(+c(i6,v),+u-(c(f(i8,i9),v)),+u-(f(i1,i4)),-u-(f(i11,i10)))","a(+c(i6,v),+u-(c(i10,v)))","a(+c(i6,v),+u-(c(i12,v)))","a(+c(i6,v),+u-(c(i2,v)))","a(+c(i6,v),+u-(c(i2,v)),-c(i2,v))","a(+c(i6,v),+u-(c(i3,v)),-i8)","a(+c(i6,v),+u-(c(i5,v)))","a(+c(i6,v),+u-(c(i7,v)),-c(i3,v))","a(+c(i6,v),+u-(c(i7,v)),-i6,-i7)","a(+c(i6,v),+u-(i7),-i10)","a(+c(i6,v),+v)","a(+c(i6,v),-c(i2,v),-c(i5,v))","a(+c(i6,v),-c(i3,v),-c(i4,v))","a(+c(i6,v),-g(a(+c(f(i3,i4),v),+i11)),-g(a(+c(i6,v),-i5)))","a(+c(i6,v),-g(a(+c(i2,v),-i8)))","a(+c(i6,v),-u-(c(f(i10,i11),v)))","a(+c(i6,v),-u-(c(i8,v)))","a(+c(i7,v),+c(i7,v),-c(i10,v),-c(i3,v))","a(+c(i7,v),+c(i8,v),+i1,-i1)","a(+c(i7,v),+f(i5,i6),-f(i3,i4))","a(+c(i7,v),+i10,+i8)","a(+c(i7,v),+i16,-c(i13,v),-i16)","a(+c(i7,v),+i2,+u-(c(i7,v)),-i12)","a(+c(i7,v),+i3,+i8,-c(i2,v))","a(+c(i7,v),+i7,+u-(i3))","a(+c(i7,v),+i8,-c(f(i2,i5),v),-f(i8,i7))","a(+c(i7,v),+i8,-c(i4,v))","a(+c(i7,v),+i9,+u-(i6))","a(+c(i7,v),+m(g(a(+c(i2,v),-i6)),i4))","a(+c(i7,v),+m(g(a(+c(i8,v),-i6)),u-(i2)))","a(+c(i7,v),+m(g(a(+i4,-c(i3,v))),i8),-i4)","a(+c(i7,v),+m(g(a(+i5,-v)),u-(i7)),-i1)","a(+c(i7,v),+m(g(a(-c(i3,v),-i2)),i12))","a(+c(i7,v),+q(g(a(+c(i8,v),-i7)),i5))","a(+c(i7,v),+u-(c(f(i7,i6),v)),-c(f(i3,i4),v))","a(+c(i7,v),+u-(c(i2,v)))","a(+c(i7,v),+u-(c(i2,v)),-c(i8,v))","a(+c(i7,v),+u-(c(i3,v)))","a(+c(i7,v),+u-(c(i4,v)))","a(+c(i7,v),+u-(c(i8,v)),+u-(f(i8,i5)),-u-(f(i6,i11)))","a(+c(i7,v),+u-(g(a(+c(i2,v),+i8))))","a(+c(i7,v),+u-(g(a(+c(i3,v),+i10))))","a(+c(i7,v),+u-(i9),-c(i5,v),-i11)","a(+c(i7,v),+u-(i9),-i1)","a(+c(i7,v),+u-(v))","a(+c(i7,v),-c(i11,v),-i1,-i4)","a(+c(i7,v),-c(i13,v),-c(i15,v))","a(+c(i7,v),-c(i18,v),-i15)","a(+c(i7,v),-c(i4,v))","a(+c(i7,v),-c(i5,v))","a(+c(i7,v),-c(i5,v),-i4)","a(+c(i7,v),-c(i6,v),-i2)","a(+c(i7,v),-c(i6,v),-i9)","a(+c(i7,v),-c(i8,v))","a(+c(i7,v),-g(a(+i9,+v)))","a(+c(i7,v),-g(a(+i9,-c(i2,v))))","a(+c(i7,v),-g(a(-c(i6,v),-i9)),-i9)","a(+c(i7,v),-u-(c(f(i4,i9),v)),-u-(i8))","a(+c(i8,v),+c(i9,v),+i10,+i4)","a(+c(i8,v),+c(i9,v),+i11,+u-(i4))","a(+c(i8,v),+f(i5,i3),+u-(c(f(i9,i7),v)),+u-(f(i10,i11)))","a(+c(i8,v),+g(a(+c(i8,v),+i1)),+u-(i4))","a(+c(i8,v),+g(a(+c(i8,v),-i8)),-g(a(-c(i4,v),-i6)))","a(+c(i8,v),+g(a(-c(i7,v),-i6)),-i5)","a(+c(i8,v),+g(a(-c(i8,v),-i5)))","a(+c(i8,v),+i13,+m(g(a(+c(i2,v),-i10)),u-(i4)))","a(+c(i8,v),+i2,+u-(i2),-c(i8,v))","a(+c(i8,v),+i5,+i8,+v)","a(+c(i8,v),+i7,-c(i8,v),-i7)","a(+c(i8,v),+i8,+u-(c(i11,v)),-i5)","a(+c(i8,v),+i9,+m(g(a(+i1,-c(i5,v))),i8))","a(+c(i8,v),+m(g(a(+c(i4,v),-i14)),u-(i5)))","a(+c(i8,v),+m(g(a(+c(i8,v),-i9)),i5))","a(+c(i8,v),+m(g(a(+i5,+v)),u-(i2)))","a(+c(i8,v),+m(g(a(-c(i2,v),-i5)),i4))","a(+c(i8,v),+u-(c(f(i3,i7),v)))","a(+c(i8,v),+u-(c(f(i7,i4),v)),-f(i1,i3),-u-(f(i7,i8)))","a(+c(i8,v),+u-(c(i20,v)),-c(i14,v),-c(i20,v))","a(+c(i8,v),+u-(c(i9,v)),+v)","a(+c(i8,v),+u-(c(i9,v)),-i11)","a(+c(i8,v),+u-(g(a(+i2,-c(i4,v)))))","a(+c(i8,v),+u-(g(a(+i9,+v))))","a(+c(i8,v),+u-(i11),-c(i9,v),-i5)","a(+c(i8,v),+v,-c(i6,v))","a(+c(i8,v),-c(i7,v))","a(+c(i8,v),-g(a(+i4,-c(i4,v))))","a(+c(i8,v),-u-(c(i11,v)))","a(+c(i8,v),-u-(c(i3,v)))","a(+c(i8,v),-u-(c(i7,v)))","a(+c(i9,v),+g(a(+c(f(i6,i5),v),-i4)),+g(a(+i1,-c(f(i2,i5),v))))","a(+c(i9,v),+g(a(-i9,-v)),-c(i9,v))","a(+c(i9,v),+i1,+u-(c(i9,v)))","a(+c(i9,v),+i10,+i15)","a(+c(i9,v),+i10,+m(g(a(+i10,-c(i4,v))),u-(i5)))","a(+c(i9,v),+i2,+u-(c(i9,v)),-i2)","a(+c(i9,v),+i2,+u-(i6),-c(i5,v))","a(+c(i9,v),+i2,-c(i3,v),-i3)","a(+c(i9,v),+i4,-c(i10,v))","a(+c(i9,v),+i7,-c(i5,v))","a(+c(i9,v),+i8,-i7)","a(+c(i9,v),+m(g(a(+c(i12,v),-i2)),u-(i9)),-i6)","a(+c(i9,v),+m(g(a(+v,-i3)),i5),-i8)","a(+c(i9,v),+u-(c(f(i1,i3),v)))","a(+c(i9,v),+u-(c(i2,v)),-i8)","a(+c(i9,v),+u-(c(i4,v)))","a(+c(i9,v),+u-(c(i5,v)))","a(+c(i9,v),+u-(c(i6,v)))","a(+c(i9,v),+u-(g(a(+c(i2,v),+i2))))","a(+c(i9,v),+u-(i3),-i7)","a(+c(i9,v),+u-(i5),-i12)","a(+c(i9,v),+u-(i6),-c(i3,v),-i7)","a(+c(i9,v),-c(i3,v),-c(i7,v))","a(+c(i9,v),-c(i4,v),-i4)","a(+c(i9,v),-c(i8,v),-i10)","a(+c(i9,v),-c(i9,v))","a(+c(i9,v),-g(a(+c(i7,v),+i9)))","a(+c(i9,v),-u-(c(i2,v)))","a(+f(i1,i2),+u-(c(f(i18,i11),v)),+u-(f(i13,i4)),-c(f(i15,i11),v))","a(+f(i1,i2),-c(f(i12,i11),v),-f(i12,i11),-u-(c(i5,v)))","a(+f(i1,i3),+f(i7,i6),+v)","a(+f(i1,i4),+u-(f(i5,i2)),-u-(v))","a(+f(i1,i4),+u-(f(i7,i6)),-u-(c(f(i1,i6),v)))","a(+f(i1,i6),+f(i5,i8),+u-(c(f(i7,i4),v)))","a(+f(i1,i6),+u-(c(i18,v)),+u-(f(i13,i10)),-u-(c(i18,v)))","a(+f(i1,i6),+u-(c(i5,v)),-f(i10,i9),-u-(c(f(i2,i3),v)))","a(+f(i1,i6),+u-(f(i5,i8)),-c(f(i9,i8),v))","a(+f(i1,i6),+u-(g(a(+c(i3,v),-f(i7,i4)))))","a(+f(i1,i6),-f(i7,i8),-u-(c(i5,v)))","a(+f(i1,i8),+u-(c(i2,v)),-u-(f(i3,i5)))","a(+f(i10,i11),+u-(f(i4,i5)),-c(i4,v))","a(+f(i10,i7),+u-(c(f(i4,i5),v)),-c(f(i1,i5),v),-u-(f(i11,i7)))","a(+f(i10,i7),+u-(i5),-u-(c(f(i1,i4),v)),-u-(c(f(i3,i10),v)))","a(+f(i11,i10),+u-(f(i11,i10)),-c(f(i13,i7),v),-c(f(i15,i7),v))","a(+f(i11,i12),-f(i5,i8),-u-(c(f(i11,i10),v)))","a(+f(i11,i5),+u-(c(f(i13,i3),v)),-f(i10,i7),-u-(c(f(i1,i6),v)))","a(+f(i11,i7),+u-(c(f(i7,i4),v)),-u-(c(f(i6,i7),v)),-u-(f(i4,i3)))","a(+f(i11,i8),+v,-u-(i10))","a(+f(i12,i11),-c(f(i1,i12),v),-f(i12,i11),-u-(c(f(i1,i12),v)))","a(+f(i13,i6),+f(i5,i6),-c(f(i13,i10),v),-c(f(i6,i5),v))","a(+f(i13,i8),+u-(f(i7,i12)),+v)","a(+f(i14,i3),+u-(c(f(i15,i8),v)),+u-(f(i2,i3)),-c(f(i13,i4),v))","a(+f(i15,i7),-c(i13,v),-f(i10,i9),-u-(c(f(i5,i6),v)))","a(+f(i18,i7),+u-(c(f(i13,i8),v)),+u-(f(i11,i7)),-c(f(i3,i4),v))","a(+f(i2,i11),+u-(f(i5,i2)),-c(f(i8,i7),v),-u-(c(i2,v)))","a(+f(i2,i3),+g(a(+f(i1,i3),-c(i11,v))))","a(+f(i2,i9),+u-(c(f(i13,i12),v)),+u-(f(i2,i9)),-u-(c(f(i13,i12),v)))","a(+f(i2,i9),-c(f(i4,i3),v),-f(i5,i6))","a(+f(i3,i10),+u-(c(f(i11,i10),v)),+u-(c(f(i13,i5),v)),-u-(f(i17,i10)))","a(+f(i3,i10),+u-(f(i17,i12)),+v)","a(+f(i3,i4),+f(i5,i3),+u-(c(f(i2,i9),v)),+v)","a(+f(i3,i4),+u-(c(f(i1,i7),v)),+u-(c(i3,v)),-f(i8,i5))","a(+f(i3,i4),+u-(c(f(i10,i9),v)),+u-(f(i5,i6)))","a(+f(i3,i4),-g(a(+c(i3,v),+i6)))","a(+f(i3,i5),+g(a(+c(i3,v),+f(i2,i5))))","a(+f(i3,i7),+u-(c(i7,v)),-f(i1,i2))","a(+f(i4,i5),+g(a(-c(i10,v),-i9)))","a(+f(i4,i9),+v,-u-(f(i8,i3)))","a(+f(i5,i12),+u-(c(f(i2,i3),v)),+u-(c(i15,v)),+u-(f(i10,i9)))","a(+f(i5,i4),+i8,+u-(c(f(i1,i2),v)),+u-(c(i9,v)))","a(+f(i5,i4),+u-(c(f(i6,i11),v)),+u-(f(i7,i10)),-c(i5,v))","a(+f(i5,i6),+u-(f(i7,i8)),-u-(c(f(i8,i5),v)))","a(+f(i5,i6),+u-(f(i9,i8)),-u-(c(f(i1,i2),v)))","a(+f(i6,i5),+f(i9,i5),+u-(c(f(i5,i12),v)),-c(f(i7,i12),v))","a(+f(i6,i7),+u-(c(f(i7,i5),v)),-u-(c(f(i1,i2),v)))","a(+f(i6,i7),+u-(f(i1,i2)),-c(i11,v))","a(+f(i6,i7),-f(i3,i8),-u-(c(i8,v)))","a(+f(i7,i11),+u-(c(f(i17,i6),v)),+u-(f(i18,i11)),-u-(c(f(i4,i3),v)))","a(+f(i7,i12),+u-(c(f(i9,i4),v)),-f(i9,i10))","a(+f(i7,i6),+u-(f(i3,i4)),-u-(c(f(i2,i3),v)))","a(+f(i7,i6),-f(i7,i8),-u-(c(f(i7,i8),v)))","a(+f(i7,i8),+u-(c(f(i4,i3),v)),-u-(c(f(i2,i5),v)))","a(+f(i7,i8),+u-(c(i5,v)),-f(i1,i6))","a(+f(i8,i3),+u-(c(f(i3,i5),v)),-f(i8,i3),-u-(c(f(i3,i5),v)))","a(+f(i8,i7),+u-(c(i3,v)),+u-(c(i6,v)),+u-(i3))","a(+f(i9,i2),+u-(c(i3,v)),-c(i5,v),-f(i9,i2))","a(+f(i9,i5),+u-(i7),-c(i7,v))","a(+f(i9,i5),-u-(i2),-u-(v))","a(+f(i9,i8),+u-(f(i1,i6)),-u-(c(f(i3,i4),v)))","a(+f(i9,i8),+u-(f(i9,i8)),-c(i4,v),-u-(c(i6,v)))","a(+f(i9,i8),-c(i6,v),-u-(i7))","a(+g(a(+c(f(i1,i3),v),+i11)),-g(a(+i6,-c(i6,v))))","a(+g(a(+c(f(i1,i5),v),-i7)),+g(a(+c(i6,v),-i12)),-g(a(+c(i6,v),-i5)))","a(+g(a(+c(f(i2,i3),v),-i14)),+g(a(+c(i11,v),-i7)),+g(a(-c(f(i5,i3),v),-i13)))","a(+g(a(+c(f(i2,i5),v),+i5)),-g(a(+i2,-c(i8,v))))","a(+g(a(+c(f(i3,i4),v),+i9)),+i2,-g(a(+c(f(i5,i4),v),-i3)))","a(+g(a(+c(f(i4,i5),v),-i3)),+g(a(+c(f(i8,i5),v),-i11)),-i11)","a(+g(a(+c(f(i4,i5),v),-i4)),+u-(g(a(+v,-i6))))","a(+g(a(+c(f(i5,i4),v),+i9)),+g(a(+i1,-c(f(i5,i6),v))))","a(+g(a(+c(f(i6,i5),v),-i9)),+i2,-g(a(+c(f(i1,i2),v),-i11)))","a(+g(a(+c(f(i7,i2),v),-i9)),-g(a(+c(f(i1,i5),v),-i3)))","a(+g(a(+c(f(i7,i5),v),+i11)),-g(a(+c(f(i3,i5),v),-i1)))","a(+g(a(+c(i10,v),-i1)),-c(i9,v),-g(a(+i10,-c(i2,v))))","a(+g(a(+c(i10,v),-i10)),-g(a(+c(i4,v),-i3)))","a(+g(a(+c(i10,v),-i11)),+u-(g(a(+c(i10,v),-i11))))","a(+g(a(+c(i10,v),-i13)),+u-(g(a(+i2,-c(i8,v)))))","a(+g(a(+c(i10,v),-i2)),+g(a(+i7,-c(i6,v))),-c(i5,v))","a(+g(a(+c(i10,v),-i4)),+u-(g(a(+c(i12,v),-i10))),-g(a(+c(i9,v),+i3)))","a(+g(a(+c(i10,v),-i5)),+g(a(+i1,-c(i10,v))))","a(+g(a(+c(i10,v),-i7)),+g(a(+c(i4,v),-i14)),-g(a(-c(i8,v),-i13)))","a(+g(a(+c(i10,v),-i7)),+g(a(+c(i6,v),-i2)))","a(+g(a(+c(i10,v),-i7)),+g(a(+i13,-c(i15,v))))","a(+g(a(+c(i11,v),+f(i1,i2))),+u-(g(a(+f(i7,i5),-c(i5,v)))),-c(i7,v))","a(+g(a(+c(i11,v),-i3)),-c(i10,v))","a(+g(a(+c(i11,v),-i9)),+g(a(+c(i2,v),-i6)),+i11)","a(+g(a(+c(i12,v),-i14)),-g(a(+c(i11,v),-i2)))","a(+g(a(+c(i13,v),+i13)),-g(a(+c(i13,v),+i13)))","a(+g(a(+c(i13,v),-i10)),+g(a(+c(i5,v),-i15)),+g(a(+i1,-c(i13,v))))","a(+g(a(+c(i13,v),-i11)),+u-(g(a(+i1,-c(i15,v)))))","a(+g(a(+c(i13,v),-i12)),+u-(i2),-g(a(+v,-i13)))","a(+g(a(+c(i13,v),-i7)),+u-(i14),-g(a(+c(i7,v),-i13)))","a(+g(a(+c(i14,v),+f(i2,i3))),+g(a(+c(i9,v),-i9)),-g(a(+c(i4,v),-f(i8,i3))))","a(+g(a(+c(i14,v),+f(i3,i4))),+u-(g(a(+f(i3,i2),-v))))","a(+g(a(+c(i14,v),-f(i3,i4))),+u-(g(a(-c(i14,v),-f(i1,i6)))))","a(+g(a(+c(i14,v),-i13)),+g(a(+i8,-c(i5,v))),+i5)","a(+g(a(+c(i14,v),-i14)),+g(a(+c(i6,v),-i7)),+g(a(+i6,-c(i15,v))))","a(+g(a(+c(i14,v),-i15)),-g(a(+i5,-c(i6,v))))","a(+g(a(+c(i15,v),-i11)),+u-(g(a(+i10,-c(i3,v)))),-c(i5,v))","a(+g(a(+c(i15,v),-i11)),-g(a(+c(i11,v),-i13)),-i3)","a(+g(a(+c(i15,v),-i3)),+u-(g(a(+i11,-c(i13,v)))))","a(+g(a(+c(i15,v),-i5)),+g(a(+i4,-c(i11,v))))","a(+g(a(+c(i2,v),+c(i9,v),-i2)),-g(a(+i9,-c(i7,v))))","a(+g(a(+c(i2,v),+i1)),-g(a(+c(i8,v),-i3)))","a(+g(a(+c(i2,v),+i1)),-g(a(+i3,-c(i5,v))))","a(+g(a(+c(i2,v),+i2)),+g(a(+c(i6,v),-i6)))","a(+g(a(+c(i2,v),+i3)),-c(i5,v))","a(+g(a(+c(i2,v),+i4)),-g(a(+c(i7,v),-i2)))","a(+g(a(+c(i2,v),+i6)),-g(a(+i8,-c(i3,v))))","a(+g(a(+c(i2,v),+i6)),-i7)","a(+g(a(+c(i2,v),+i8)),+u-(g(a(+c(i8,v),+i4))))","a(+g(a(+c(i2,v),+i8)),-g(a(+i2,+v)))","a(+g(a(+c(i2,v),+i8)),-g(a(+i9,-c(i7,v))))","a(+g(a(+c(i2,v),-i3)),+g(a(+c(i6,v),-i8)))","a(+g(a(+c(i2,v),-i3)),+g(a(+i12,-c(i9,v))),+i2)","a(+g(a(+c(i2,v),-i5)),-g(a(+i8,-c(i9,v))))","a(+g(a(+c(i2,v),-i9)),-g(a(+i9,-c(i5,v))))","a(+g(a(+c(i3,v),+f(i5,i3))),+u-(g(a(+c(i6,v),+f(i3,i4)))))","a(+g(a(+c(i3,v),+i2)),+u-(g(a(+i9,-c(i2,v)))))","a(+g(a(+c(i3,v),+i5)),+u-(g(a(+c(i9,v),+i5))))","a(+g(a(+c(i3,v),+i5)),+u-(g(a(-i9,-v))))","a(+g(a(+c(i3,v),+i7)),-i8)","a(+g(a(+c(i3,v),-i1)),+i1,-c(i3,v))","a(+g(a(+c(i3,v),-i2)),+u-(g(a(+f(i3,i5),-v))))","a(+g(a(+c(i3,v),-i3)),+g(a(-c(i5,v),-i3)),-g(a(+c(i8,v),-i9)))","a(+g(a(+c(i3,v),-i7)),+g(a(+v,-i1)),-i10)","a(+g(a(+c(i4,v),+i11)),-c(i12,v))","a(+g(a(+c(i4,v),+i12)),+u-(g(a(+c(i4,v),+i1))))","a(+g(a(+c(i4,v),+i15)),+g(a(-c(i10,v),-i14)),-g(a(-c(i6,v),-i5)))","a(+g(a(+c(i4,v),+i2)),-g(a(+c(i6,v),-i6)))","a(+g(a(+c(i4,v),+i4)),+i8)","a(+g(a(+c(i4,v),+i7)),-c(i2,v))","a(+g(a(+c(i4,v),+i8)),-g(a(+c(i4,v),+i6)))","a(+g(a(+c(i4,v),+i9)),+g(a(-c(i2,v),-i4)),-c(f(i4,i5),v))","a(+g(a(+c(i4,v),+i9)),+u-(i3),-g(a(+c(i9,v),+i3)))","a(+g(a(+c(i4,v),-i1)),+u-(i1),-c(i7,v))","a(+g(a(+c(i4,v),-i5)),-c(i4,v))","a(+g(a(+c(i4,v),-i7)),+u-(g(a(-c(i2,v),-i6))))","a(+g(a(+c(i4,v),-i9)),+u-(g(a(-i5,-v))))","a(+g(a(+c(i5,v),+f(i1,i6))),+u-(f(i7,i3)))","a(+g(a(+c(i5,v),+i3)),+u-(i6),-i5)","a(+g(a(+c(i5,v),+i6)),+u-(g(a(+c(i5,v),+i3))))","a(+g(a(+c(i5,v),+i9)),+g(a(-c(i6,v),-i6)))","a(+g(a(+c(i5,v),-f(i5,i2))),+u-(g(a(+f(i1,i6),-c(i8,v)))))","a(+g(a(+c(i5,v),-i14)),+i7)","a(+g(a(+c(i5,v),-i2)),+g(a(+c(i8,v),-i2)))","a(+g(a(+c(i5,v),-i2)),-g(a(+i7,-c(i2,v))))","a(+g(a(+c(i5,v),-i4)),+i9,-c(i7,v))","a(+g(a(+c(i5,v),-i5)),+g(a(+c(i8,v),+i4)))","a(+g(a(+c(i5,v),-i5)),+g(a(-c(i3,v),-i8)),+i11)","a(+g(a(+c(i5,v),-i6)),+u-(g(a(+c(i5,v),-i2))))","a(+g(a(+c(i5,v),-i6)),-g(a(+c(i3,v),+i3)))","a(+g(a(+c(i6,v),+i1)),+g(a(-c(i6,v),-i9)))","a(+g(a(+c(i6,v),+i1)),+u-(g(a(+c(i3,v),+i6))))","a(+g(a(+c(i6,v),+i2)),-i4)","a(+g(a(+c(i6,v),+i4)),+g(a(-i14,-v)),-g(a(-c(i6,v),-i4)))","a(+g(a(+c(i6,v),+i8)),+u-(i1),-g(a(+c(i9,v),+i5)))","a(+g(a(+c(i6,v),+i9)),+i8)","a(+g(a(+c(i6,v),+i9)),-g(a(+c(i7,v),+i9)))","a(+g(a(+c(i6,v),-i3)),+u-(c(i3,v)))","a(+g(a(+c(i6,v),-i3)),-g(a(+i2,-c(i4,v))))","a(+g(a(+c(i6,v),-i5)),+g(a(+i2,-c(i4,v))))","a(+g(a(+c(i6,v),-i8)),-g(a(+c(i2,v),+i8)))","a(+g(a(+c(i7,v),+i1)),+u-(g(a(+c(i6,v),+i2))))","a(+g(a(+c(i7,v),+i2)),+g(a(-c(i5,v),-i7)))","a(+g(a(+c(i7,v),+i3)),+u-(g(a(+i4,-c(i5,v)))))","a(+g(a(+c(i7,v),+i3)),-c(i9,v))","a(+g(a(+c(i7,v),+i5)),+v)","a(+g(a(+c(i7,v),+i6)),-g(a(+c(i7,v),+i8)))","a(+g(a(+c(i7,v),+i6)),-i2)","a(+g(a(+c(i7,v),+i7)),-g(a(+c(i6,v),+i3)))","a(+g(a(+c(i7,v),-i11)),+u-(g(a(+i6,-c(i8,v)))),-g(a(+i3,-c(i4,v))))","a(+g(a(+c(i7,v),-i4)),+u-(g(a(+c(i13,v),-i14))))","a(+g(a(+c(i7,v),-i4)),+u-(i2),-c(i5,v))","a(+g(a(+c(i7,v),-i4)),-g(a(+c(i2,v),+i8)))","a(+g(a(+c(i7,v),-i4)),-g(a(+i8,-c(i9,v))))","a(+g(a(+c(i7,v),-i5)),-g(a(+i1,-c(i7,v))))","a(+g(a(+c(i7,v),-i7)),+g(a(-c(i15,v),-i2)),-g(a(-c(i13,v),-i2)))","a(+g(a(+c(i8,v),+f(i4,i3))),+u-(g(a(+f(i2,i3),-c(i2,v)))))","a(+g(a(+c(i8,v),+i2)),+u-(g(a(+i6,+v))))","a(+g(a(+c(i8,v),+i5)),+u-(c(i9,v)))","a(+g(a(+c(i8,v),+i8)),-g(a(+c(i8,v),+i8)))","a(+g(a(+c(i8,v),+i9)),+u-(g(a(+c(i5,v),+i9))))","a(+g(a(+c(i8,v),-i10)),-g(a(+i11,-c(i6,v))))","a(+g(a(+c(i8,v),-i11)),-i10)","a(+g(a(+c(i8,v),-i3)),-g(a(+c(i3,v),-i1)),-i4)","a(+g(a(+c(i8,v),-i5)),+g(a(-c(i4,v),-i12)))","a(+g(a(+c(i8,v),-i5)),-g(a(-c(i3,v),-i3)))","a(+g(a(+c(i8,v),-i6)),+u-(g(a(+i7,-v))))","a(+g(a(+c(i8,v),-i6)),+u-(i4),-g(a(+c(i4,v),-i1)))","a(+g(a(+c(i8,v),-i6)),-g(a(+c(i3,v),+i1)))","a(+g(a(+c(i8,v),-i7)),-g(a(+i6,-c(i5,v))))","a(+g(a(+c(i8,v),-i8)),+g(a(+v,-i2)))","a(+g(a(+c(i8,v),-i9)),+g(a(+i4,-c(i6,v))),-g(a(+c(i8,v),+i3)))","a(+g(a(+c(i9,v),+i1)),+u-(g(a(+c(i5,v),+i6))))","a(+g(a(+c(i9,v),+i1)),+u-(g(a(+c(i8,v),+i9))))","a(+g(a(+c(i9,v),+i1)),+u-(g(a(+i6,-c(i8,v)))))","a(+g(a(+c(i9,v),+i3)),-g(a(+i7,-v)))","a(+g(a(+c(i9,v),+i7)),+g(a(-c(i2,v),-i9)))","a(+g(a(+c(i9,v),-i2)),+u-(g(a(+f(i1,i3),-c(i11,v)))),-g(a(+f(i7,i3),-c(i14,v))))","a(+g(a(+c(i9,v),-i3)),+u-(g(a(+c(i7,v),-i3))))","a(+g(a(+c(i9,v),-i4)),+u-(g(a(+i10,-c(i9,v)))))","a(+g(a(+c(i9,v),-i4)),-g(a(+c(i9,v),+i12)))","a(+g(a(+c(i9,v),-i5)),-g(a(-c(i7,v),-i2)))","a(+g(a(+c(i9,v),-i8)),+g(a(+i7,-c(i7,v))))","a(+g(a(+f(i1,i5),-c(i5,v))),+u-(g(a(+f(i1,i5),-c(i4,v)))),-g(a(+c(i4,v),-i4)))","a(+g(a(+f(i2,i3),-c(i7,v))),+i8,+u-(i9))","a(+g(a(+f(i3,i4),-c(i13,v))),-g(a(+c(i3,v),-f(i5,i4))))","a(+g(a(+f(i5,i6),+v)),-g(a(+f(i1,i3),-c(i9,v))))","a(+g(a(+f(i6,i5),-c(i8,v))),-g(a(+f(i1,i5),-c(i6,v))))","a(+g(a(+f(i7,i3),-c(i8,v))),-g(a(+c(i5,v),-f(i2,i3))))","a(+g(a(+f(i9,i5),-c(i11,v))),-g(a(-c(i4,v),-f(i1,i5))))","a(+g(a(+i1,-c(i11,v))),+u-(g(a(+i7,-c(i12,v)))))","a(+g(a(+i1,-c(i11,v))),+u-(g(a(-c(i10,v),-i2))),-g(a(+c(i12,v),+i3)))","a(+g(a(+i1,-c(i2,v))),-g(a(+c(i15,v),-i9)),-g(a(+c(i9,v),+i15)))","a(+g(a(+i1,-c(i2,v))),-g(a(+i10,-c(i9,v))))","a(+g(a(+i1,-c(i4,v))),-g(a(+c(i2,v),-i7)))","a(+g(a(+i1,-c(i5,v))),-g(a(+i7,-c(i7,v))))","a(+g(a(+i1,-c(i7,v))),+u-(g(a(+c(i6,v),-i8))))","a(+g(a(+i1,-c(i7,v))),-g(a(+v,-i1)))","a(+g(a(+i10,-c(i10,v))),+g(a(+i15,-c(i8,v))),-g(a(-c(i7,v),-i7)))","a(+g(a(+i10,-c(i10,v))),-g(a(+i11,-c(i9,v))))","a(+g(a(+i10,-c(i3,v))),-g(a(-c(i3,v),-i2)))","a(+g(a(+i10,-c(i9,v))),+u-(g(a(+c(i10,v),-i11))))","a(+g(a(+i10,-v)),+u-(g(a(+i13,-c(f(i1,i3),v)))),-i9)","a(+g(a(+i11,-c(i10,v))),-g(a(+i7,-c(i10,v))))","a(+g(a(+i11,-c(i6,v))),-g(a(+i12,-c(i10,v))))","a(+g(a(+i11,-v)),+u-(i11),+v)","a(+g(a(+i12,-c(i12,v))),+g(a(-c(i10,v),-i4)))","a(+g(a(+i12,-c(i13,v))),-g(a(+i10,-c(i13,v))))","a(+g(a(+i12,-c(i13,v))),-g(a(+i10,-c(i3,v))),-g(a(-c(i5,v),-i11)))","a(+g(a(+i12,-c(i4,v))),+u-(g(a(+c(i6,v),-i7))),-g(a(+c(i9,v),+i4)))","a(+g(a(+i12,-c(i4,v))),+u-(g(a(+c(i7,v),+i12))))","a(+g(a(+i13,-c(i15,v))),-g(a(+i13,-c(i2,v))))","a(+g(a(+i14,-c(i11,v))),-g(a(+c(i11,v),-i6)))","a(+g(a(+i15,-c(i12,v))),-i5)","a(+g(a(+i15,-c(i13,v))),+i11,-g(a(+c(i6,v),+i3)))","a(+g(a(+i15,-c(i9,v))),+u-(g(a(+c(i14,v),-i6))),-g(a(+i12,-c(i15,v))))","a(+g(a(+i2,-c(i12,v))),-g(a(+c(i6,v),-i7)))","a(+g(a(+i2,-c(i2,v))),+i4,-g(a(+i6,-c(i2,v))))","a(+g(a(+i2,-c(i3,v))),+g(a(+i5,-c(i12,v))),+i4)","a(+g(a(+i2,-c(i3,v))),+u-(c(i2,v)))","a(+g(a(+i2,-v)),+u-(g(a(+c(i10,v),-i9))))","a(+g(a(+i3,-c(f(i4,i5),v))),+u-(g(a(+c(i6,v),-i7))))","a(+g(a(+i3,-c(f(i4,i5),v))),-g(a(+i12,-c(f(i3,i2),v))))","a(+g(a(+i3,-c(i2,v))),-g(a(-c(i8,v),-i3)))","a(+g(a(+i3,-c(i4,v))),-c(i2,v),-v)","a(+g(a(+i3,-c(i5,v))),+u-(c(i6,v)))","a(+g(a(+i3,-c(i6,v))),+u-(g(a(-c(i4,v),-i4))))","a(+g(a(+i3,-c(i9,v))),+g(a(+i8,+v)))","a(+g(a(+i4,+v)),+u-(g(a(+i8,-c(i5,v)))))","a(+g(a(+i4,-c(i5,v))),+u-(v))","a(+g(a(+i4,-c(i9,v))),+g(a(-f(i5,i2),-v)),-g(a(+c(i9,v),+f(i2,i5))))","a(+g(a(+i4,-c(i9,v))),+i1,-i1)","a(+g(a(+i4,-c(i9,v))),-f(i2,i5))","a(+g(a(+i5,-c(f(i7,i6),v))),-g(a(+c(f(i5,i6),v),+i8)))","a(+g(a(+i5,-c(i10,v))),-g(a(-c(i5,v),-f(i1,i3))))","a(+g(a(+i5,-c(i11,v))),+u-(g(a(+i3,-c(i11,v)))))","a(+g(a(+i5,-c(i3,v))),-g(a(+i7,-c(i4,v))))","a(+g(a(+i5,-c(i3,v),-c(i6,v))),-g(a(+i5,-c(i9,v))))","a(+g(a(+i5,-c(i7,v))),+g(a(-c(i3,v),-i4)))","a(+g(a(+i5,-v)),-c(i7,v))","a(+g(a(+i6,+v)),-g(a(+i9,+v)))","a(+g(a(+i6,-c(i2,v))),-g(a(+i9,-c(f(i1,i4),v))))","a(+g(a(+i6,-c(i3,v))),+g(a(-c(i5,v),-i3)))","a(+g(a(+i6,-c(i3,v))),-g(a(+c(i10,v),-i5)))","a(+g(a(+i6,-c(i7,v))),+i5,-g(a(+c(i2,v),-i3)))","a(+g(a(+i6,-c(i7,v))),+u-(g(a(+c(i7,v),+i7))))","a(+g(a(+i6,-c(i8,v))),+u-(g(a(+c(i3,v),-i1))))","a(+g(a(+i6,-c(i9,v))),+i1,+i4)","a(+g(a(+i6,-v)),-g(a(+c(i6,v),+i1)))","a(+g(a(+i7,+v)),-c(i9,v))","a(+g(a(+i7,-c(i2,v))),+u-(g(a(+c(i4,v),-i8))))","a(+g(a(+i7,-c(i3,v))),+u-(g(a(+i9,-c(i5,v)))))","a(+g(a(+i7,-c(i3,v))),-g(a(+c(i6,v),-i4)))","a(+g(a(+i7,-c(i4,v))),+u-(g(a(+i3,-c(i4,v)))))","a(+g(a(+i7,-c(i7,v))),+u-(g(a(+c(i5,v),-i1))))","a(+g(a(+i7,-c(i8,v))),-g(a(+c(i4,v),-i1)))","a(+g(a(+i7,-v)),+u-(g(a(-c(i12,v),-i1))),-g(a(+c(i10,v),+i12)))","a(+g(a(+i7,-v)),-g(a(+c(i7,v),-i3)))","a(+g(a(+i7,-v)),-g(a(-c(f(i1,i4),v),-i14)))","a(+g(a(+i8,+v)),+u-(g(a(+c(i6,v),+i4))))","a(+g(a(+i8,-c(i8,v))),+g(a(-c(i6,v),-i1)))","a(+g(a(+i8,-c(i8,v))),-g(a(+i11,-c(i10,v))))","a(+g(a(+i8,-v)),+u-(g(a(+i9,-c(i7,v)))))","a(+g(a(+i9,-c(i13,v))),+u-(g(a(-c(i8,v),-i11))))","a(+g(a(+i9,-c(i6,v))),+u-(g(a(+v,-i4))),-i13)","a(+g(a(+i9,-c(i7,v))),+u-(c(i3,v)),-g(a(+c(i3,v),+i9)))","a(+g(a(+i9,-c(i7,v))),+u-(g(a(-c(i5,v),-i7))))","a(+g(a(+v,-i5)),-g(a(+i4,-c(i6,v))))","a(+g(a(+v,-i7)),-g(a(+c(f(i1,i6),v),+i6)))","a(+g(a(-c(i10,v),-f(i8,i5))),+g(a(-c(i7,v),-f(i2,i5))),+u-(g(a(+c(i3,v),-i8))))","a(+g(a(-c(i10,v),-i13)),-g(a(-c(i15,v),-i8)))","a(+g(a(-c(i12,v),-i9)),-g(a(-i9,-v)))","a(+g(a(-c(i14,v),-i10)),+g(a(-i5,-v)),-g(a(-c(i15,v),-i15)))","a(+g(a(-c(i14,v),-i12)),-g(a(-c(i10,v),-i14)))","a(+g(a(-c(i15,v),-i2)),-i13)","a(+g(a(-c(i2,v),-i5)),+i9)","a(+g(a(-c(i2,v),-i7)),+i9)","a(+g(a(-c(i3,v),-i1)),+u-(g(a(+c(i9,v),-f(i2,i3)))))","a(+g(a(-c(i3,v),-i8)),-g(a(-c(i7,v),-i5)))","a(+g(a(-c(i4,v),-i4)),+u-(g(a(+v,-i9))))","a(+g(a(-c(i5,v),-i10)),-g(a(+i12,-c(i10,v))))","a(+g(a(-c(i5,v),-i6)),+i7)","a(+g(a(-c(i5,v),-i8)),-g(a(-c(i5,v),-i5)))","a(+g(a(-c(i6,v),-i2)),-g(a(+c(i8,v),-i2)))","a(+g(a(-c(i6,v),-i7)),-c(i9,v))","a(+g(a(-c(i6,v),-i7)),-g(a(+i8,-c(i9,v))))","a(+g(a(-c(i6,v),-i7)),-g(a(-c(i9,v),-i3)))","a(+g(a(-c(i7,v),-i3)),+u-(g(a(+c(i3,v),-i9))))","a(+g(a(-c(i7,v),-i3)),-g(a(+c(i9,v),-i9)))","a(+g(a(-c(i7,v),-i4)),+i8)","a(+g(a(-c(i7,v),-i4)),+u-(c(i6,v)))","a(+g(a(-c(i8,v),-i11)),-g(a(+i11,-c(i7,v))))","a(+g(a(-c(i8,v),-i12)),+i12)","a(+g(a(-c(i9,v),-i12)),+u-(g(a(-c(i12,v),-i6))))","a(+g(a(-c(i9,v),-i13)),+i13)","a(+g(a(-c(i9,v),-i3)),+i6)","a(+g(a(-c(i9,v),-i9)),+u-(g(a(-i9,-v))))","a(+g(a(-i1,-v)),+i5)","a(+g(a(-i1,-v)),-g(a(+i9,-c(i8,v))))","a(+g(a(-i12,-v)),+i12)","a(+g(a(-i3,-v)),-g(a(-c(i4,v),-i3)))","a(+g(a(-i7,-v)),+i9)","a(+i1,+i6,+v,-c(i7,v))","a(+i1,+i6,-g(a(+c(i5,v),-i8)))","a(+i1,+i7,-c(i5,v))","a(+i1,+m(g(a(+c(i12,v),-i7)),i4),-c(i10,v))","a(+i1,+m(g(a(+c(i4,v),+i5)),i6))","a(+i1,+m(g(a(-c(i14,v),-i2)),u-(i4)),-c(i13,v))","a(+i1,+q(g(a(-c(i7,v),-i12)),u-(i3)))","a(+i1,+u-(c(f(i17,i5),v)),+u-(f(i10,i7)),-c(f(i2,i3),v))","a(+i1,+u-(c(f(i4,i7),v)),+u-(f(i6,i7)),-u-(c(f(i9,i4),v)))","a(+i1,+u-(c(i9,v)),+v)","a(+i1,-c(i11,v),-c(i9,v),-i5)","a(+i1,-c(i13,v),-c(i13,v),-i10)","a(+i1,-g(a(+c(i9,v),-i2)))","a(+i10,+i10,+u-(c(i16,v)),-v)","a(+i10,+i16,-c(i18,v))","a(+i10,+m(f(i1,i3),g(a(-c(i15,v),-i5))))","a(+i10,+u-(c(i10,v)),-c(i2,v))","a(+i10,+u-(c(i13,v)),-c(i16,v))","a(+i10,+u-(c(i9,v)),-c(i3,v))","a(+i10,-c(i6,v),-i8)","a(+i10,-c(i9,v),-i9)","a(+i11,+m(g(a(+i1,-c(i5,v))),i9))","a(+i11,+u-(c(i13,v)),-c(i16,v))","a(+i11,+u-(i18),-c(i19,v),-c(i7,v))","a(+i12,+i9,-c(i3,v))","a(+i12,+m(g(a(+c(i6,v),-i5)),u-(i4)))","a(+i12,+m(g(a(+i2,-c(i10,v))),u-(i10)),-c(i11,v))","a(+i12,+u-(c(f(i7,i10),v)),-u-(c(f(i3,i4),v)))","a(+i12,+u-(c(f(i8,i9),v)),-u-(c(f(i11,i12),v)),-u-(i10))","a(+i12,+u-(c(i16,v)),-c(i13,v))","a(+i12,+u-(c(i16,v)),-c(i15,v))","a(+i12,+u-(g(a(+i13,-c(i11,v)))),-g(a(+c(i12,v),-i12)))","a(+i12,+u-(i2),-v)","a(+i12,-g(a(+c(i10,v),-i1)))","a(+i13,+i15,-c(i17,v))","a(+i13,+i16,+u-(c(i16,v)),-c(i16,v))","a(+i13,+i4,-c(i10,v))","a(+i13,+i9,-c(i16,v))","a(+i13,+q(g(a(+c(i15,v),+i4)),i3))","a(+i13,+u-(c(i15,v)),-c(i15,v),-i13)","a(+i14,+i20,-c(i12,v),-c(i18,v))","a(+i14,+u-(g(a(+i13,-c(i7,v)))),-g(a(+c(i13,v),-i8)))","a(+i14,+u-(i8),-c(i13,v),-c(i6,v))","a(+i15,-c(i13,v),-i10)","a(+i15,-c(i16,v),-c(i3,v),-i9)","a(+i16,+i4,-c(i16,v),-c(i3,v))","a(+i16,+u-(c(i12,v)),-c(i18,v),-i14)","a(+i16,+u-(i1),-v)","a(+i17,-c(i14,v),-i17)","a(+i18,-c(i13,v),-i14)","a(+i19,+i19,+u-(c(i3,v)),-c(i14,v))","a(+i19,+i5,-c(i19,v))","a(+i19,-c(i17,v),-c(i9,v),-i15)","a(+i2,+m(g(a(+c(i7,v),-i3)),u-(i7)))","a(+i2,+m(g(a(-c(i5,v),-i6)),u-(i9)))","a(+i2,+q(g(a(+c(i8,v),-i12)),i6))","a(+i2,+u-(c(f(i12,i11),v)),-u-(c(f(i12,i11),v)))","a(+i2,+u-(g(a(+c(i5,v),+i1))))","a(+i2,+u-(g(a(+c(i5,v),-i14))))","a(+i2,+u-(i2),-c(i5,v),-c(i8,v))","a(+i2,+u-(i5),-c(i9,v))","a(+i2,+u-(i5),-v)","a(+i2,+u-(i6),-c(i3,v))","a(+i2,-c(i10,v),-i2)","a(+i2,-c(i12,v),-i1)","a(+i2,-c(i5,v),-i12)","a(+i2,-g(a(+c(i11,v),-i3)))","a(+i2,-g(a(+c(i7,v),-i6)))","a(+i20,+u-(c(i18,v)),-c(i19,v),-i10)","a(+i20,-c(i14,v),-i12)","a(+i3,+i9,+u-(c(i7,v)),-c(i11,v))","a(+i3,+m(g(a(+c(i3,v),+i1)),i5))","a(+i3,+m(g(a(-c(i8,v),-i3)),u-(i8)),-c(i12,v))","a(+i3,+q(g(a(+c(i7,v),+i6)),u-(i8)))","a(+i3,+u-(c(i2,v)),-u-(f(i1,i3)))","a(+i3,+u-(c(i8,v)),-v)","a(+i3,+u-(g(a(+c(i6,v),+i3))))","a(+i3,+u-(g(a(+i3,-c(i6,v)))))","a(+i3,+u-(i3),-c(i6,v))","a(+i3,-c(i14,v),-i16)","a(+i3,-g(a(+i7,-v)))","a(+i4,+m(g(a(+c(i2,v),-i1)),i4))","a(+i4,+m(g(a(+c(i3,v),+i1)),i3),-v)","a(+i4,+m(g(a(+i8,-c(i9,v))),i4),-c(i7,v))","a(+i4,+m(g(a(+i9,-c(i8,v))),u-(i7)),-c(i9,v))","a(+i4,+m(g(a(-c(i2,v),-i2)),u-(i6)))","a(+i4,+q(g(a(-c(i6,v),-i5)),u-(i5)))","a(+i4,+u-(c(f(i5,i6),v)),-c(f(i1,i9),v))","a(+i4,+u-(c(i11,v)),-c(i3,v))","a(+i4,+u-(c(i17,v)),-c(i20,v))","a(+i4,+u-(c(i4,v)),-g(a(+c(i2,v),-i2)))","a(+i4,+u-(c(i7,v)),+v,-i8)","a(+i4,+u-(g(a(+c(i12,v),-f(i3,i5)))),-g(a(-c(i4,v),-f(i2,i5))))","a(+i4,+u-(g(a(+c(i5,v),+i3))))","a(+i4,+u-(g(a(+c(i9,v),-i8))))","a(+i4,+u-(i4),-c(i9,v))","a(+i4,+u-(v),-c(i2,v),-i6)","a(+i4,-g(a(+c(i2,v),+i1)))","a(+i4,-g(a(+c(i5,v),+i8)),-g(a(+c(i9,v),-i5)))","a(+i5,+i9,-c(i2,v))","a(+i5,+u-(c(f(i10,i9),v)),-f(i9,i10),-u-(c(i4,v)))","a(+i5,+u-(c(i12,v)),-c(i3,v))","a(+i5,+u-(g(a(+c(i4,v),+i3))))","a(+i5,+u-(g(a(+c(i5,v),-i2))))","a(+i5,+u-(i4),-g(a(+v,-i6)))","a(+i5,+u-(i7),-c(i2,v),-c(i8,v))","a(+i5,-c(i3,v),-i9,-v)","a(+i5,-c(i6,v),-i4)","a(+i5,-c(i7,v),-i9)","a(+i5,-g(a(+c(i2,v),-i6)),-g(a(+c(i4,v),+i3)))","a(+i5,-g(a(+c(i5,v),+i4)))","a(+i5,-g(a(+i5,-c(i2,v))))","a(+i6,+i8,-c(i12,v),-c(i7,v))","a(+i6,+m(g(a(+c(i4,v),-i7)),i2))","a(+i6,+m(g(a(+c(i9,v),+i4)),i5),-c(i9,v))","a(+i6,+m(g(a(+i11,-c(i9,v))),i3),-v)","a(+i6,+m(g(a(-c(i4,v),-i14)),u-(i5)))","a(+i6,+u-(c(i14,v)),-c(i16,v),-i15)","a(+i6,+u-(c(i8,v)),-c(i3,v),-i1)","a(+i6,+u-(g(a(+c(i3,v),-i7))))","a(+i6,+u-(g(a(+c(i5,v),-i4))))","a(+i6,+u-(v),-c(i2,v),-i6)","a(+i6,-c(i2,v),-c(i5,v),-i8)","a(+i7,+m(g(a(+c(i4,v),+i1)),i9),-v)","a(+i7,+m(g(a(+c(i5,v),+i2)),i7))","a(+i7,+m(g(a(+c(i5,v),-i8)),u-(f(i9,i4))))","a(+i7,+m(g(a(+c(i8,v),+i2)),i2),-c(i7,v))","a(+i7,+u-(c(f(i16,i11),v)),+u-(c(f(i2,i3),v)),+u-(i7))","a(+i7,+u-(c(f(i4,i9),v)),-c(f(i1,i6),v))","a(+i7,+u-(c(i10,v)),+u-(f(i13,i10)),-u-(c(i9,v)))","a(+i7,+u-(c(i6,v)),-c(i11,v),-i1)","a(+i7,+u-(c(i8,v)),-c(i5,v),-i4)","a(+i7,+u-(g(a(+c(i2,v),-i6))),-v)","a(+i7,+u-(g(a(+c(i9,v),+i3))),-g(a(+c(i6,v),+i2)))","a(+i7,-c(i5,v),-g(a(+c(i4,v),-i4)))","a(+i7,-g(a(+c(i7,v),+i3)))","a(+i7,-g(a(+i5,-c(i2,v))),-i4)","a(+i7,-g(a(-c(i6,v),-i2)))","a(+i8,+i9,-g(a(+c(i8,v),+i7)))","a(+i8,+q(g(a(+i4,-c(i9,v))),i4))","a(+i8,+u-(c(i2,v)),-c(f(i10,i7),v),-i8)","a(+i8,+u-(g(a(+c(i3,v),+i5))))","a(+i8,+u-(g(a(+c(i8,v),+i5))))","a(+i8,+u-(i6),-c(i9,v))","a(+i8,-c(i4,v),-i3)","a(+i8,-g(a(+i9,-c(i3,v))))","a(+i9,+m(g(a(+c(i3,v),+i6)),u-(i8)))","a(+i9,+q(g(a(+i4,-c(i8,v))),i7))","a(+i9,+u-(g(a(+c(i9,v),+i1))))","a(+i9,-c(i2,v),-i5)","a(+i9,-g(a(+c(i2,v),+i1)))","a(+m(f(i5,i2),g(a(+c(i9,v),-i15))),+q(g(a(+i12,-c(i6,v))),u-(i12)))","a(+m(f(i7,i2),g(a(+i8,-c(i5,v)))),-c(i2,v))","a(+m(g(a(+c(i10,v),-i11)),u-(i2)),+q(g(a(+c(i12,v),-i11)),u-(i2)))","a(+m(g(a(+c(i10,v),-i2)),i8),-m(g(a(+i13,-c(i11,v))),u-(i3)))","a(+m(g(a(+c(i10,v),-i5)),u-(i2)),+m(g(a(-c(i6,v),-i9)),u-(i7)))","a(+m(g(a(+c(i11,v),+i6)),i5),-m(g(a(+i6,-c(i2,v))),u-(i6)))","a(+m(g(a(+c(i11,v),-i11)),i2),-q(g(a(+i7,-c(i10,v))),u-(i3)))","a(+m(g(a(+c(i11,v),-i2)),u-(i4)),+m(g(a(+c(i4,v),-i10)),u-(i6)))","a(+m(g(a(+c(i11,v),-i3)),i5),-c(i4,v),-i1)","a(+m(g(a(+c(i12,v),+i6)),u-(i4)),-c(i9,v),-i2)","a(+m(g(a(+c(i12,v),-i6)),u-(i12)),-m(g(a(+c(i10,v),-i14)),u-(i7)))","a(+m(g(a(+c(i12,v),-i6)),u-(i7)),-c(i2,v),-i7)","a(+m(g(a(+c(i13,v),+i12)),u-(i5)),+m(g(a(-c(i11,v),-i11)),u-(i7)))","a(+m(g(a(+c(i13,v),+i15)),u-(i6)),-q(g(a(-c(i11,v),-i15)),f(i1,i7)))","a(+m(g(a(+c(i13,v),-i3)),i7),-m(g(a(+i3,-c(i5,v))),u-(i7)))","a(+m(g(a(+c(i14,v),+i7)),i11),+m(g(a(-c(i11,v),-i10)),i12))","a(+m(g(a(+c(i14,v),-i2)),i2),+m(g(a(-c(i14,v),-i11)),i2))","a(+m(g(a(+c(i2,v),+i1)),u-(i3)),-q(g(a(+i4,-c(i5,v))),i9))","a(+m(g(a(+c(i2,v),+i2)),u-(i8)),+m(g(a(-c(i6,v),-i11)),u-(i2)))","a(+m(g(a(+c(i2,v),+i2)),u-(i8)),-m(g(a(-c(i3,v),-i8)),i2))","a(+m(g(a(+c(i2,v),+i5)),i8),+m(g(a(+c(i4,v),-i9)),i4))","a(+m(g(a(+c(i2,v),+i7)),i4),+m(g(a(+i1,-c(i5,v))),i8))","a(+m(g(a(+c(i2,v),+i8)),i5),-c(i10,v))","a(+m(g(a(+c(i2,v),-i1)),u-(i11)),+m(g(a(+i13,-c(i15,v))),i4))","a(+m(g(a(+c(i2,v),-i11)),i10),+q(g(a(+i9,-c(i7,v))),f(i1,i4)))","a(+m(g(a(+c(i2,v),-i2)),u-(i6)),+m(g(a(+c(i8,v),-i10)),i3))","a(+m(g(a(+c(i2,v),-i3)),i7),+m(g(a(+c(i3,v),-i3)),i3))","a(+m(g(a(+c(i2,v),-i6)),u-(i6)),+m(g(a(+c(i4,v),-i4)),i3))","a(+m(g(a(+c(i2,v),-i7)),u-(i6)),-v)","a(+m(g(a(+c(i2,v),-i8)),u-(i6)),+m(g(a(+c(i7,v),+i9)),u-(i3)))","a(+m(g(a(+c(i2,v),-i9)),u-(i2)),-i11)","a(+m(g(a(+c(i3,v),+i14)),u-(i8)),+m(g(a(-c(i6,v),-i4)),u-(i7)))","a(+m(g(a(+c(i3,v),+i3)),i7),-i9)","a(+m(g(a(+c(i3,v),+i3)),u-(i4)),-m(g(a(+i2,-c(i3,v))),i4))","a(+m(g(a(+c(i3,v),+i9)),i2),+m(g(a(+c(i6,v),+i5)),i6))","a(+m(g(a(+c(i3,v),-i1)),i2),-q(g(a(+i5,-c(i9,v))),u-(i7)))","a(+m(g(a(+c(i3,v),-i3)),i8),-i11)","a(+m(g(a(+c(i3,v),-i4)),i4),-i7)","a(+m(g(a(+c(i3,v),-i7)),i7),+m(g(a(-c(i7,v),-i2)),i5))","a(+m(g(a(+c(i3,v),-i8)),i5),+m(g(a(+i5,-v)),i2))","a(+m(g(a(+c(i3,v),-i8)),u-(i6)),-q(g(a(+c(i4,v),+i8)),i2))","a(+m(g(a(+c(i4,v),+i5)),u-(i9)),+m(g(a(+i9,-v)),i9))","a(+m(g(a(+c(i4,v),+i9)),u-(i4)),+m(g(a(+i2,-c(i4,v))),u-(i4)))","a(+m(g(a(+c(i4,v),-i1)),u-(i9)),+m(g(a(+i3,-c(i3,v))),i9))","a(+m(g(a(+c(i4,v),-i14)),u-(i6)),+m(g(a(+i10,-c(i8,v))),u-(i7)))","a(+m(g(a(+c(i4,v),-i3)),u-(i9)),-m(g(a(+i3,-c(i2,v))),i9))","a(+m(g(a(+c(i4,v),-i6)),i5),-i9)","a(+m(g(a(+c(i5,v),+i1)),u-(i2)),+q(g(a(+c(i6,v),+i9)),i6))","a(+m(g(a(+c(i5,v),+i6)),i6),-m(g(a(-c(i10,v),-i10)),u-(i3)))","a(+m(g(a(+c(i5,v),-i14)),u-(i5)),-i12)","a(+m(g(a(+c(i5,v),-i3)),i4),-i4)","a(+m(g(a(+c(i6,v),+i2)),i3),-m(g(a(-c(i2,v),-i2)),i6))","a(+m(g(a(+c(i6,v),+i3)),i2),-m(g(a(-i4,-v)),u-(i4)))","a(+m(g(a(+c(i6,v),+i7)),i4),-i8)","a(+m(g(a(+c(i6,v),-i1)),i9),-m(g(a(+i8,-c(i8,v))),u-(i5)))","a(+m(g(a(+c(i6,v),-i2)),u-(i7)),+m(g(a(-c(i6,v),-i7)),i2))","a(+m(g(a(+c(i6,v),-i3)),i8),-c(i9,v))","a(+m(g(a(+c(i6,v),-i5)),u-(i9)),-i6)","a(+m(g(a(+c(i6,v),-i7)),u-(i3)),-m(g(a(-c(i5,v),-i1)),u-(i2)))","a(+m(g(a(+c(i6,v),-i8)),i5),+m(g(a(+c(i7,v),-i3)),u-(i6)))","a(+m(g(a(+c(i6,v),-i9)),u-(i4)),-c(i13,v))","a(+m(g(a(+c(i6,v),-i9)),u-(i5)),-m(g(a(+c(i7,v),+i15)),i3))","a(+m(g(a(+c(i7,v),+i2)),u-(i6)),-c(i5,v))","a(+m(g(a(+c(i7,v),+i5)),u-(i10)),-m(g(a(+c(i15,v),+i5)),u-(i2)))","a(+m(g(a(+c(i7,v),-i1)),i3),+q(g(a(+c(i5,v),-i2)),i2))","a(+m(g(a(+c(i7,v),-i1)),u-(i9)),-i4)","a(+m(g(a(+c(i7,v),-i13)),u-(i3)),-i14)","a(+m(g(a(+c(i7,v),-i5)),i8),-m(g(a(+c(i3,v),-i10)),i4))","a(+m(g(a(+c(i7,v),-i7)),u-(i3)),-i3)","a(+m(g(a(+c(i7,v),-i7)),u-(i3)),-m(g(a(+c(i8,v),-i7)),u-(i6)))","a(+m(g(a(+c(i7,v),-i8)),u-(i5)),-c(i7,v),-i6)","a(+m(g(a(+c(i8,v),+i3)),i9),+m(g(a(+c(i9,v),+i1)),u-(i9)))","a(+m(g(a(+c(i8,v),+i4)),u-(f(i1,i4))),+q(g(a(-c(i2,v),-i10)),u-(i5)))","a(+m(g(a(+c(i8,v),+i5)),i6),+m(g(a(-i3,-v)),i8))","a(+m(g(a(+c(i8,v),-i10)),i2),-q(g(a(+c(i6,v),-i12)),i2))","a(+m(g(a(+c(i8,v),-i9)),i6),-c(i15,v))","a(+m(g(a(+c(i9,v),+i5)),i3),-m(g(a(+c(i8,v),-i2)),i8))","a(+m(g(a(+c(i9,v),+i7)),u-(i7)),-m(g(a(+c(i5,v),+i7)),u-(i4)))","a(+m(g(a(+c(i9,v),-i12)),u-(i4)),-c(i7,v))","a(+m(g(a(+c(i9,v),-i3)),i7),+q(g(a(+v,-i5)),u-(f(i1,i7))))","a(+m(g(a(+c(i9,v),-i4)),i9),+m(g(a(+i7,-c(i9,v))),i8))","a(+m(g(a(+c(i9,v),-i7)),i8),-m(g(a(+c(i6,v),-i3)),i7))","a(+m(g(a(+c(i9,v),-i7)),i9),+m(g(a(+i3,-c(i7,v))),i6))","a(+m(g(a(+i1,-c(i3,v))),u-(i5)),+v,-i8)","a(+m(g(a(+i1,-c(i4,v))),u-(i9)),+m(g(a(+i5,-c(i9,v))),i3))","a(+m(g(a(+i1,-c(i6,v))),i2),+q(g(a(+i6,-c(i10,v))),i2))","a(+m(g(a(+i1,-c(i6,v))),u-(i2)),-q(g(a(+v,-i4)),i4))","a(+m(g(a(+i1,-v)),u-(i6)),-i4)","a(+m(g(a(+i11,-c(i11,v))),u-(i4)),-m(g(a(+i5,-c(i3,v))),u-(i9)))","a(+m(g(a(+i11,-c(i15,v))),u-(i4)),-m(g(a(+c(i15,v),-i1)),i4))","a(+m(g(a(+i12,-c(i13,v))),u-(i3)),-c(i10,v),-i13)","a(+m(g(a(+i13,-c(i12,v))),u-(i6)),-c(i2,v))","a(+m(g(a(+i13,-v)),u-(i6)),+m(g(a(-c(i6,v),-i1)),u-(i10)))","a(+m(g(a(+i2,-c(i11,v))),u-(i7)),-m(g(a(+i9,-c(i6,v))),u-(i3)))","a(+m(g(a(+i2,-c(i14,v))),u-(i4)),-m(g(a(-c(i12,v),-i10)),u-(i3)))","a(+m(g(a(+i2,-c(i3,v))),i10),-q(g(a(-c(i8,v),-i8)),u-(i4)))","a(+m(g(a(+i2,-c(i5,v))),u-(i4)),-i12)","a(+m(g(a(+i2,-c(i8,v))),u-(i4)),+m(g(a(+i3,-c(i7,v))),i5))","a(+m(g(a(+i3,+v)),i6),-m(g(a(+i6,-c(i3,v))),i7))","a(+m(g(a(+i3,-c(i12,v))),u-(i5)),-q(g(a(+i9,-c(i9,v))),i9))","a(+m(g(a(+i3,-c(i3,v))),u-(i3)),-m(g(a(+c(i5,v),+i5)),u-(i11)))","a(+m(g(a(+i3,-v)),u-(i2)),-c(i9,v))","a(+m(g(a(+i4,+v)),i5),+q(g(a(-c(i3,v),-i7)),u-(i7)))","a(+m(g(a(+i4,+v)),i7),-q(g(a(+i6,-c(i4,v))),i2))","a(+m(g(a(+i4,-c(i8,v))),u-(i2)),+q(g(a(-c(i9,v),-i12)),i2))","a(+m(g(a(+i5,+v)),u-(i6)),+m(g(a(+i6,-c(i4,v))),i5))","a(+m(g(a(+i5,-c(i3,v))),u-(i3)),-m(g(a(+i8,-v)),u-(i4)))","a(+m(g(a(+i5,-c(i3,v))),u-(i7)),-i2)","a(+m(g(a(+i5,-c(i8,v))),u-(i7)),-m(g(a(+i9,-c(i9,v))),u-(i8)))","a(+m(g(a(+i6,-c(i14,v))),u-(i3)),-c(i13,v))","a(+m(g(a(+i6,-c(i15,v))),u-(i5)),-m(g(a(+c(i3,v),-i5)),u-(i3)))","a(+m(g(a(+i6,-c(i2,v))),u-(i9)),-v)","a(+m(g(a(+i6,-c(i5,v))),i8),-i1)","a(+m(g(a(+i6,-v)),u-(i4)),-i6)","a(+m(g(a(+i7,-c(i9,v))),u-(i3)),-i12)","a(+m(g(a(+i8,-c(i3,v))),i10),-c(i2,v),-i8)","a(+m(g(a(+i8,-c(i4,v))),u-(i11)),-c(i4,v))","a(+m(g(a(+i8,-c(i7,v))),i12),-m(g(a(+i13,-c(i9,v))),i2))","a(+m(g(a(+i9,+v)),u-(i5)),-c(i4,v))","a(+m(g(a(+i9,-c(i13,v))),u-(i4)),-q(g(a(+i5,-c(i9,v))),u-(f(i1,i3))))","a(+m(g(a(+i9,-c(i4,v))),u-(i2)),-q(g(a(+i8,-c(i8,v))),i2))","a(+m(g(a(+i9,-c(i8,v))),i4),-m(g(a(+c(i3,v),+i8)),i4))","a(+m(g(a(+i9,-c(i9,v))),i3),-c(i9,v),-i6)","a(+m(g(a(+i9,-v)),i2),-c(i8,v))","a(+m(g(a(+i9,-v)),u-(i9)),+q(g(a(+c(i14,v),+i2)),u-(i2)))","a(+m(g(a(-c(i10,v),-i1)),i3),-i8)","a(+m(g(a(-c(i10,v),-i4)),i2),+m(g(a(-c(i2,v),-i7)),u-(i9)))","a(+m(g(a(-c(i10,v),-i7)),u-(f(i3,i5))),-i14)","a(+m(g(a(-c(i12,v),-i4)),u-(i2)),+q(g(a(+i15,-c(i7,v))),f(i1,i3)))","a(+m(g(a(-c(i13,v),-i15)),u-(i6)),-i8)","a(+m(g(a(-c(i13,v),-i7)),u-(i8)),+m(g(a(-c(i8,v),-i11)),i8))","a(+m(g(a(-c(i2,v),-i1)),i7),+m(g(a(-c(i5,v),-i6)),i5))","a(+m(g(a(-c(i3,v),-i1)),i8),-q(g(a(+i8,-c(i8,v))),u-(f(i1,i3))))","a(+m(g(a(-c(i3,v),-i2)),u-(i7)),-m(g(a(+c(i7,v),-i1)),i3))","a(+m(g(a(-c(i3,v),-i9)),u-(i8)),+q(g(a(+i12,-c(i2,v))),u-(f(i3,i7))))","a(+m(g(a(-c(i4,v),-i10)),u-(i5)),-q(g(a(+i10,-c(i14,v))),u-(f(i5,i6))))","a(+m(g(a(-c(i4,v),-i11)),i9),-m(g(a(-c(i6,v),-i2)),i10))","a(+m(g(a(-c(i4,v),-i2)),u-(i7)),-m(g(a(+i2,-c(i9,v))),i6))","a(+m(g(a(-c(i5,v),-i3)),u-(i2)),-c(i7,v))","a(+m(g(a(-c(i5,v),-i6)),u-(i10)),-m(g(a(+i3,-c(i14,v))),u-(i8)))","a(+m(g(a(-c(i6,v),-i1)),i8),-i9)","a(+m(g(a(-c(i6,v),-i5)),i4),-m(g(a(-c(i7,v),-i2)),u-(i2)))","a(+m(g(a(-c(i6,v),-i7)),i2),+q(g(a(+c(i2,v),+i1)),i3))","a(+m(g(a(-c(i8,v),-i10)),u-(i8)),-m(g(a(-c(i10,v),-i15)),u-(i8)))","a(+m(g(a(-c(i8,v),-i5)),i4),-m(f(i5,i4),g(a(-c(i9,v),-i13))))","a(+m(g(a(-c(i9,v),-i8)),i3),-c(i2,v))","a(+m(g(a(-i1,-v)),i6),+q(g(a(-c(i9,v),-i1)),u-(i2)))","a(+m(g(a(-i5,-v)),i7),-q(g(a(+c(i2,v),-i8)),i8))","a(+m(g(a(-i9,-v)),u-(i3)),-c(i8,v))","a(+q(g(a(+c(i10,v),+i4)),i5),-i12)","a(+q(g(a(+c(i10,v),-i11)),i4),-q(g(a(+i1,-c(i13,v))),i2))","a(+q(g(a(+c(i11,v),-i5)),i11),-c(i8,v))","a(+q(g(a(+c(i12,v),+i11)),i3),-i7)","a(+q(g(a(+c(i12,v),+i9)),i9),+q(g(a(+c(i3,v),+i6)),i6))","a(+q(g(a(+c(i15,v),-i3)),u-(i7)),-q(g(a(+i5,-c(i6,v))),u-(f(i7,i8))))","a(+q(g(a(+c(i15,v),-i6)),i10),+q(g(a(+c(i2,v),+i8)),u-(f(i4,i3))))","a(+q(g(a(+c(i2,v),+i5)),u-(i4)),-q(g(a(+i3,+v)),i2))","a(+q(g(a(+c(i2,v),+i6)),f(i1,i6)),-i3)","a(+q(g(a(+c(i2,v),+i6)),i2),+q(g(a(+c(i8,v),-i4)),u-(i4)))","a(+q(g(a(+c(i2,v),-i3)),u-(i6)),+q(g(a(-c(i3,v),-i9)),u-(i2)))","a(+q(g(a(+c(i3,v),+i1)),i2),-q(g(a(+v,-i2)),u-(i7)))","a(+q(g(a(+c(i5,v),+i7)),i5),-q(g(a(+c(i11,v),+i3)),u-(f(i5,i3))))","a(+q(g(a(+c(i5,v),-i5)),u-(i5)),-q(g(a(+c(i5,v),-i8)),i4))","a(+q(g(a(+c(i6,v),-i1)),u-(i3)),-i7)","a(+q(g(a(+c(i6,v),-i3)),u-(i3)),-q(g(a(+c(i2,v),+i8)),i8))","a(+q(g(a(+c(i7,v),-i10)),i7),-c(i11,v))","a(+q(g(a(+c(i7,v),-i10)),i9),+q(g(a(+i7,-c(i5,v))),u-(i6)))","a(+q(g(a(+c(i8,v),-i5)),u-(f(i4,i3))),+q(g(a(+i14,-c(i8,v))),u-(i8)))","a(+q(g(a(+i1,+v)),i5),-c(i7,v))","a(+q(g(a(+i1,-c(i7,v))),u-(i5)),+q(g(a(-c(i9,v),-i9)),i4))","a(+q(g(a(+i10,-c(i2,v))),i5),-i15)","a(+q(g(a(+i10,-c(i5,v))),i6),-i6)","a(+q(g(a(+i12,-c(i14,v))),u-(i2)),-q(g(a(-c(i10,v),-i13)),u-(i3)))","a(+q(g(a(+i2,-c(i4,v))),i8),-q(g(a(+c(i2,v),-i9)),i12))","a(+q(g(a(+i3,-c(i10,v))),u-(f(i8,i3))),+q(g(a(-c(i15,v),-i9)),i4))","a(+q(g(a(+i3,-c(i12,v))),i3),-c(i10,v))","a(+q(g(a(+i4,-c(i7,v))),u-(i4)),-c(i4,v))","a(+q(g(a(+i5,-c(i10,v))),u-(i2)),-i12)","a(+q(g(a(+i5,-c(i10,v))),u-(i9)),-v)","a(+q(g(a(+i5,-c(i7,v))),u-(i7)),-i3)","a(+q(g(a(+i8,-c(i12,v))),u-(i9)),+q(g(a(-c(i4,v),-i8)),i9))","a(+q(g(a(+v,-i3)),u-(f(i1,i4))),-q(g(a(+i8,+v)),i4))","a(+q(g(a(-c(i11,v),-i14)),i2),-i4)","a(+q(g(a(-c(i12,v),-i1)),i12),-c(i9,v))","a(+q(g(a(-c(i12,v),-i4)),i2),-q(g(a(+c(i9,v),+i10)),u-(i5)))","a(+q(g(a(-c(i15,v),-i12)),u-(i2)),-q(g(a(+v,-i8)),u-(i2)))","a(+q(g(a(-c(i2,v),-i3)),u-(i9)),-i6)","a(+q(g(a(-c(i4,v),-i4)),u-(i2)),+q(g(a(-c(i4,v),-i5)),i5))","a(+q(g(a(-c(i4,v),-i6)),u-(i8)),+q(g(a(-c(i5,v),-i7)),i4))","a(+q(g(a(-i6,-v)),i9),-q(g(a(-c(i2,v),-i4)),u-(i12)))","a(+u-(c(f(i1,i12),v)),-u-(c(f(i2,i9),v)),-u-(i17))","a(+u-(c(f(i1,i2),v)),+u-(c(f(i7,i6),v)))","a(+u-(c(f(i1,i2),v)),-c(f(i1,i2),v))","a(+u-(c(f(i1,i2),v)),-c(f(i3,i2),v))","a(+u-(c(f(i1,i2),v)),-u-(c(f(i4,i7),v)))","a(+u-(c(f(i1,i3),v)),+u-(c(f(i7,i6),v)))","a(+u-(c(f(i1,i3),v)),+u-(c(i7,v)))","a(+u-(c(f(i1,i3),v)),-c(f(i5,i2),v),-c(f(i7,i6),v))","a(+u-(c(f(i1,i3),v)),-u-(c(f(i5,i6),v)))","a(+u-(c(f(i1,i5),v)),+u-(c(f(i4,i5),v)),+u-(i9),-i7)","a(+u-(c(f(i1,i5),v)),-u-(c(f(i1,i2),v)))","a(+u-(c(f(i1,i5),v)),-u-(c(f(i1,i6),v)))","a(+u-(c(f(i1,i5),v)),-u-(c(f(i2,i3),v)))","a(+u-(c(f(i1,i6),v)),+u-(c(f(i5,i2),v)))","a(+u-(c(f(i1,i6),v)),+u-(c(i4,v)),-u-(c(f(i9,i8),v)))","a(+u-(c(f(i1,i6),v)),-f(i6,i5),-u-(c(f(i5,i3),v)),-u-(f(i6,i5)))","a(+u-(c(f(i1,i6),v)),-i19,-u-(c(f(i4,i9),v)))","a(+u-(c(f(i1,i6),v)),-i6,-u-(c(f(i3,i4),v)))","a(+u-(c(f(i1,i9),v)),-c(f(i8,i9),v))","a(+u-(c(f(i1,i9),v)),-u-(c(f(i1,i2),v)))","a(+u-(c(f(i10,i11),v)),+u-(f(i13,i12)),+u-(f(i5,i2)),-c(f(i12,i11),v))","a(+u-(c(f(i10,i9),v)),-c(i6,v),-f(i1,i11),-i2)","a(+u-(c(f(i11,i10),v)),+u-(c(i20,v)),-c(f(i1,i2),v),-c(f(i12,i5),v))","a(+u-(c(f(i11,i12),v)),+u-(f(i7,i4)),+u-(f(i9,i8)))","a(+u-(c(f(i11,i8),v)),+u-(c(f(i3,i5),v)))","a(+u-(c(f(i11,i9),v)),+u-(c(f(i4,i9),v)),+u-(c(i9,v)),-u-(c(f(i2,i3),v)))","a(+u-(c(f(i12,i5),v)),+u-(c(f(i9,i2),v)),-c(f(i1,i10),v),-u-(c(i11,v)))","a(+u-(c(f(i13,i12),v)),-f(i8,i9),-u-(c(i9,v)),-u-(f(i11,i12)))","a(+u-(c(f(i13,i7),v)),+u-(f(i15,i8)),-c(f(i8,i7),v),-u-(f(i1,i2)))","a(+u-(c(f(i14,i11),v)),+u-(c(f(i8,i11),v)),+u-(f(i7,i6)),-u-(f(i11,i2)))","a(+u-(c(f(i14,i3),v)),+u-(c(f(i17,i6),v)),+u-(f(i14,i11)),+u-(f(i8,i11)))","a(+u-(c(f(i15,i4),v)),+u-(c(f(i17,i2),v)),+u-(c(i19,v)),-c(f(i3,i4),v))","a(+u-(c(f(i15,i8),v)),+u-(c(f(i15,i8),v)),-c(i6,v),-u-(c(f(i3,i4),v)))","a(+u-(c(f(i15,i8),v)),+u-(f(i7,i12)),-u-(c(i8,v)),-u-(f(i5,i8)))","a(+u-(c(f(i15,i8),v)),+u-(i16),-u-(c(f(i15,i8),v)))","a(+u-(c(f(i15,i8),v)),-u-(c(f(i10,i9),v)))","a(+u-(c(f(i16,i5),v)),+u-(c(i8,v)))","a(+u-(c(f(i17,i12),v)),+u-(f(i6,i7)),+u-(i3),-c(i3,v))","a(+u-(c(f(i17,i6),v)),+u-(c(f(i9,i2),v)),-c(f(i2,i3),v),-c(i17,v))","a(+u-(c(f(i17,i8),v)),+u-(f(i1,i2)),-c(f(i9,i2),v),-f(i3,i2))","a(+u-(c(f(i2,i3),v)),+u-(c(f(i8,i7),v)))","a(+u-(c(f(i2,i3),v)),-c(f(i2,i7),v))","a(+u-(c(f(i2,i3),v)),-c(f(i7,i3),v))","a(+u-(c(f(i2,i3),v)),-u-(c(f(i5,i8),v)))","a(+u-(c(f(i2,i3),v)),-u-(c(f(i6,i7),v)))","a(+u-(c(f(i2,i5),v)),-u-(c(f(i1,i3),v)))","a(+u-(c(f(i2,i5),v)),-u-(c(f(i2,i7),v)))","a(+u-(c(f(i2,i7),v)),-u-(c(f(i1,i5),v)))","a(+u-(c(f(i2,i9),v)),+u-(c(f(i8,i3),v)))","a(+u-(c(f(i2,i9),v)),-u-(c(f(i4,i5),v)))","a(+u-(c(f(i3,i10),v)),+u-(f(i5,i12)),+u-(i5),-u-(c(f(i5,i4),v)))","a(+u-(c(f(i3,i2),v)),+u-(c(f(i7,i8),v)),-u-(c(f(i11,i8),v)))","a(+u-(c(f(i3,i4),v)),+u-(c(f(i9,i8),v)),-i2)","a(+u-(c(f(i3,i4),v)),+u-(f(i16,i9)),-c(i10,v),-i3)","a(+u-(c(f(i3,i4),v)),-g(a(+i10,-c(i6,v))))","a(+u-(c(f(i3,i4),v)),-u-(c(f(i1,i8),v)))","a(+u-(c(f(i3,i5),v)),+u-(f(i17,i6)),+u-(f(i9,i2)),-c(f(i12,i5),v))","a(+u-(c(f(i3,i7),v)),-c(f(i4,i7),v))","a(+u-(c(f(i3,i8),v)),+u-(c(f(i7,i4),v)))","a(+u-(c(f(i3,i8),v)),+u-(c(f(i7,i4),v)),-u-(c(f(i9,i8),v)))","a(+u-(c(f(i3,i8),v)),+u-(c(f(i9,i2),v)))","a(+u-(c(f(i3,i8),v)),+u-(c(i8,v)))","a(+u-(c(f(i3,i8),v)),-i11,-u-(c(f(i5,i6),v)))","a(+u-(c(f(i4,i3),v)),-u-(c(f(i3,i2),v)))","a(+u-(c(f(i4,i3),v)),-u-(c(f(i9,i4),v)))","a(+u-(c(f(i4,i5),v)),-u-(c(f(i2,i11),v)))","a(+u-(c(f(i4,i7),v)),+u-(c(i6,v)))","a(+u-(c(f(i4,i7),v)),+u-(i1),-u-(c(f(i17,i6),v)),-u-(f(i14,i9)))","a(+u-(c(f(i4,i7),v)),-c(f(i9,i5),v))","a(+u-(c(f(i4,i9),v)),-c(f(i5,i9),v))","a(+u-(c(f(i5,i11),v)),+u-(f(i3,i2)),-f(i13,i10))","a(+u-(c(f(i5,i3),v)),-u-(c(f(i9,i4),v)))","a(+u-(c(f(i5,i4),v)),+u-(f(i7,i6)),-u-(c(f(i2,i7),v)),-u-(i7))","a(+u-(c(f(i5,i4),v)),-c(f(i1,i2),v),-u-(c(f(i11,i4),v)))","a(+u-(c(f(i5,i6),v)),+u-(c(f(i7,i2),v)))","a(+u-(c(f(i5,i6),v)),+u-(c(f(i7,i2),v)),-i7)","a(+u-(c(f(i5,i6),v)),+u-(c(f(i8,i3),v)))","a(+u-(c(f(i5,i6),v)),-c(f(i1,i11),v))","a(+u-(c(f(i5,i6),v)),-c(f(i7,i6),v))","a(+u-(c(f(i5,i6),v)),-u-(c(f(i9,i10),v)),-u-(i14))","a(+u-(c(f(i5,i8),v)),-u-(c(f(i1,i6),v)))","a(+u-(c(f(i5,i8),v)),-u-(c(f(i4,i5),v)))","a(+u-(c(f(i5,i9),v)),+u-(i3),-c(f(i4,i9),v),-i8)","a(+u-(c(f(i5,i9),v)),-c(f(i4,i9),v))","a(+u-(c(f(i5,i9),v)),-f(i7,i12),-u-(c(f(i7,i6),v)))","a(+u-(c(f(i6,i11),v)),+u-(c(i2,v)),+u-(i4),-f(i12,i7))","a(+u-(c(f(i6,i11),v)),-u-(c(f(i2,i3),v)))","a(+u-(c(f(i6,i5),v)),-c(i11,v))","a(+u-(c(f(i6,i7),v)),+u-(f(i13,i10)),+u-(f(i3,i2)))","a(+u-(c(f(i7,i10),v)),+u-(c(i9,v)),-f(i9,i2),-i5)","a(+u-(c(f(i7,i12),v)),-c(f(i2,i5),v))","a(+u-(c(f(i7,i12),v)),-c(f(i4,i9),v),-i3,-u-(f(i13,i5)))","a(+u-(c(f(i7,i3),v)),+u-(f(i14,i9)),-u-(c(f(i13,i3),v)),-u-(f(i14,i9)))","a(+u-(c(f(i7,i3),v)),-u-(c(i2,v)),-u-(c(i2,v)),-u-(c(i4,v)))","a(+u-(c(f(i7,i4),v)),+u-(c(i13,v)),-c(f(i11,i12),v),-u-(c(f(i14,i3),v)))","a(+u-(c(f(i7,i4),v)),-c(f(i1,i2),v),-c(f(i5,i4),v),-c(f(i5,i8),v))","a(+u-(c(f(i7,i5),v)),-g(a(+i6,-c(f(i4,i5),v))))","a(+u-(c(f(i7,i6),v)),+u-(c(i6,v)),+u-(c(i9,v)))","a(+u-(c(f(i7,i6),v)),+u-(c(i8,v)),-c(i4,v))","a(+u-(c(f(i7,i6),v)),-c(f(i5,i6),v))","a(+u-(c(f(i7,i6),v)),-u-(c(f(i7,i5),v)))","a(+u-(c(f(i7,i8),v)),-c(f(i9,i8),v))","a(+u-(c(f(i7,i8),v)),-u-(c(f(i1,i6),v)))","a(+u-(c(f(i7,i9),v)),+u-(i5),-c(f(i2,i9),v),-i2)","a(+u-(c(f(i8,i5),v)),-u-(c(f(i7,i4),v)))","a(+u-(c(f(i8,i9),v)),-c(f(i1,i9),v))","a(+u-(c(f(i9,i11),v)),+u-(f(i11,i2)),-i13,-u-(c(i9,v)))","a(+u-(c(f(i9,i2),v)),-u-(c(f(i9,i2),v)),-u-(i2))","a(+u-(c(f(i9,i4),v)),-u-(c(f(i18,i11),v)))","a(+u-(c(f(i9,i4),v)),-u-(c(f(i9,i7),v)))","a(+u-(c(f(i9,i7),v)),+u-(i2),-u-(c(f(i1,i6),v)),-u-(f(i9,i8)))","a(+u-(c(f(i9,i7),v)),-i2,-u-(c(f(i9,i7),v)))","a(+u-(c(f(i9,i8),v)),+u-(v),-i3,-i9)","a(+u-(c(f(i9,i8),v)),-u-(c(f(i7,i12),v)),-u-(f(i9,i10)))","a(+u-(c(i10,v)),+u-(f(i12,i5)),-c(f(i1,i2),v),-i3)","a(+u-(c(i10,v)),-c(i13,v),-i13,-i5)","a(+u-(c(i11,v)),+u-(c(i5,v)))","a(+u-(c(i11,v)),+v,-i3,-i5)","a(+u-(c(i11,v)),+v,-v)","a(+u-(c(i11,v)),-c(i13,v),-c(i13,v),-c(i7,v))","a(+u-(c(i11,v)),-c(i3,v),-c(i7,v))","a(+u-(c(i11,v)),-u-(c(i6,v)))","a(+u-(c(i12,v)),+u-(c(i7,v)))","a(+u-(c(i12,v)),+u-(f(i3,i4)),-u-(c(i11,v)),-u-(f(i8,i3)))","a(+u-(c(i12,v)),+v,-c(i7,v),-c(i9,v))","a(+u-(c(i12,v)),-u-(v))","a(+u-(c(i13,v)),-c(i10,v))","a(+u-(c(i13,v)),-c(i14,v),-i10,-i8)","a(+u-(c(i13,v)),-u-(c(i15,v)))","a(+u-(c(i14,v)),-c(f(i8,i3),v))","a(+u-(c(i14,v)),-c(i11,v))","a(+u-(c(i14,v)),-c(i4,v),-i13,-i9)","a(+u-(c(i14,v)),-u-(c(i4,v)))","a(+u-(c(i15,v)),+u-(c(i5,v)))","a(+u-(c(i15,v)),-c(i20,v))","a(+u-(c(i16,v)),-c(i18,v),-i17)","a(+u-(c(i16,v)),-u-(c(f(i1,i8),v)),-u-(c(f(i5,i2),v)),-u-(c(i10,v)))","a(+u-(c(i17,v)),-u-(c(i20,v)))","a(+u-(c(i19,v)),-c(i14,v),-i18,-i4)","a(+u-(c(i2,v)),+u-(c(i9,v)))","a(+u-(c(i2,v)),+u-(f(i3,i4)),-u-(f(i1,i3)))","a(+u-(c(i2,v)),+u-(f(i7,i6)),-c(i7,v),-u-(i4))","a(+u-(c(i2,v)),+v)","a(+u-(c(i2,v)),-c(i10,v))","a(+u-(c(i2,v)),-c(i18,v),-i18)","a(+u-(c(i2,v)),-c(i3,v),-i1,-i11)","a(+u-(c(i2,v)),-u-(c(i5,v)))","a(+u-(c(i20,v)),-c(i19,v),-i15,-i20)","a(+u-(c(i3,v)),+u-(c(i3,v)))","a(+u-(c(i3,v)),+u-(c(i4,v)))","a(+u-(c(i3,v)),+u-(c(i6,v)))","a(+u-(c(i3,v)),+v)","a(+u-(c(i3,v)),-f(i7,i8),-u-(c(i4,v)),-u-(f(i9,i2)))","a(+u-(c(i3,v)),-g(a(+c(i3,v),-i9)))","a(+u-(c(i3,v)),-g(a(-c(i2,v),-i4)))","a(+u-(c(i3,v)),-i5,-i6,-v)","a(+u-(c(i3,v)),-u-(c(i2,v)))","a(+u-(c(i3,v)),-u-(c(i7,v)))","a(+u-(c(i4,v)),+u-(c(i6,v)))","a(+u-(c(i4,v)),+u-(c(i7,v)))","a(+u-(c(i4,v)),+v,-c(i8,v))","a(+u-(c(i4,v)),-c(f(i10,i3),v))","a(+u-(c(i4,v)),-c(i19,v),-i13,-i16)","a(+u-(c(i4,v)),-c(i5,v))","a(+u-(c(i4,v)),-c(i7,v),-v)","a(+u-(c(i4,v)),-i7,-v)","a(+u-(c(i4,v)),-u-(c(i10,v)))","a(+u-(c(i5,v)),+u-(c(i8,v)))","a(+u-(c(i5,v)),+u-(f(i3,i8)),+u-(i3))","a(+u-(c(i5,v)),+u-(v))","a(+u-(c(i5,v)),+v)","a(+u-(c(i5,v)),-c(i11,v),-i1)","a(+u-(c(i5,v)),-c(i3,v))","a(+u-(c(i5,v)),-c(i3,v),-c(i8,v),-v)","a(+u-(c(i5,v)),-c(i4,v))","a(+u-(c(i5,v)),-u-(c(i2,v)))","a(+u-(c(i5,v)),-u-(c(i3,v)))","a(+u-(c(i6,v)),+u-(c(i8,v)))","a(+u-(c(i6,v)),+u-(f(i10,i11)),+u-(i1),-u-(c(i4,v)))","a(+u-(c(i6,v)),+u-(f(i12,i11)),+u-(i6),-c(f(i11,i12),v))","a(+u-(c(i6,v)),-c(i4,v))","a(+u-(c(i6,v)),-c(i5,v))","a(+u-(c(i6,v)),-g(a(+c(f(i1,i2),v),-i1)),-g(a(+i2,-c(i7,v))))","a(+u-(c(i6,v)),-u-(c(i4,v)))","a(+u-(c(i6,v)),-u-(v))","a(+u-(c(i7,v)),+u-(c(i9,v)))","a(+u-(c(i7,v)),+u-(f(i13,i10)),+u-(f(i3,i5)))","a(+u-(c(i7,v)),+v,-c(i9,v))","a(+u-(c(i7,v)),-c(i15,v),-i12,-i19)","a(+u-(c(i7,v)),-c(i3,v))","a(+u-(c(i7,v)),-c(i4,v))","a(+u-(c(i7,v)),-g(a(+c(i7,v),-i12)),-g(a(-c(i9,v),-i8)))","a(+u-(c(i7,v)),-g(a(-c(i4,v),-i5)))","a(+u-(c(i7,v)),-u-(c(i8,v)))","a(+u-(c(i8,v)),-c(i2,v),-c(i9,v))","a(+u-(c(i8,v)),-c(i9,v))","a(+u-(c(i8,v)),-c(i9,v),-g(a(-c(i6,v),-i7)))","a(+u-(c(i8,v)),-f(i5,i9),-f(i7,i6),-u-(c(i8,v)))","a(+u-(c(i8,v)),-u-(c(i3,v)))","a(+u-(c(i9,v)),+u-(f(i10,i3)),-f(i5,i6))","a(+u-(c(i9,v)),-c(i10,v))","a(+u-(c(i9,v)),-c(i11,v),-i3)","a(+u-(c(i9,v)),-c(i5,v))","a(+u-(c(i9,v)),-c(i8,v),-c(i9,v))","a(+u-(c(i9,v)),-g(a(+c(i2,v),-i10)),-g(a(+i3,-c(i7,v))))","a(+u-(c(i9,v)),-g(a(-c(i8,v),-i4)))","a(+u-(c(i9,v)),-u-(c(i3,v)))","a(+u-(f(i1,i10)),+v,-f(i17,i12))","a(+u-(f(i1,i2)),+u-(f(i7,i5)),-c(i6,v))","a(+u-(f(i1,i5)),-f(i3,i4),-u-(c(i7,v)))","a(+u-(f(i11,i10)),-c(f(i6,i7),v),-u-(f(i3,i4)))","a(+u-(f(i11,i2)),+u-(f(i5,i6)),-c(f(i14,i11),v))","a(+u-(f(i11,i9)),+u-(f(i5,i12)),-u-(v))","a(+u-(f(i13,i8)),+u-(f(i15,i4)),-c(f(i3,i10),v))","a(+u-(f(i2,i5)),-c(f(i14,i5),v),-u-(c(i11,v)),-u-(f(i18,i7)))","a(+u-(f(i3,i10)),-c(f(i15,i11),v),-f(i9,i2))","a(+u-(f(i3,i2)),+u-(f(i5,i6)),-c(i13,v))","a(+u-(f(i3,i2)),+u-(f(i7,i8)),-v)","a(+u-(f(i3,i5)),-g(a(-c(i2,v),-f(i6,i5))))","a(+u-(f(i3,i8)),-c(f(i15,i8),v),-i3,-u-(c(f(i11,i12),v)))","a(+u-(f(i4,i3)),+v,-u-(f(i2,i9)))","a(+u-(f(i5,i12)),-u-(f(i7,i4)),-u-(v))","a(+u-(f(i5,i2)),-g(a(-c(i5,v),-f(i4,i5))))","a(+u-(f(i5,i4)),-f(i1,i2),-v)","a(+u-(f(i5,i6)),-f(i3,i2),-v)","a(+u-(f(i5,i6)),-u-(c(f(i6,i11),v)),-u-(f(i11,i10)))","a(+u-(f(i5,i6)),-u-(c(i5,v)),-u-(f(i5,i8)))","a(+u-(f(i7,i5)),+u-(f(i8,i5)),-c(f(i3,i10),v),-u-(c(f(i11,i5),v)))","a(+u-(f(i8,i11)),-c(f(i1,i4),v),-c(f(i11,i8),v),-u-(f(i8,i11)))","a(+u-(f(i8,i7)),+u-(i8),-u-(c(i4,v)))","a(+u-(f(i9,i10)),-c(f(i14,i9),v),-u-(f(i1,i12)))","a(+u-(f(i9,i2)),-g(a(+i5,-c(i2,v))))","a(+u-(g(a(+c(f(i2,i5),v),+i8))),-c(i5,v),-g(a(+i4,-c(f(i7,i2),v))))","a(+u-(g(a(+c(f(i4,i5),v),-i8))),-c(f(i9,i5),v))","a(+u-(g(a(+c(f(i9,i4),v),-i9))),-g(a(+c(f(i3,i4),v),-i6)))","a(+u-(g(a(+c(i10,v),-f(i5,i2)))),-g(a(+c(i14,v),+f(i1,i5))))","a(+u-(g(a(+c(i11,v),+i6))),-i3)","a(+u-(g(a(+c(i11,v),-i11))),-c(i11,v),-g(a(+c(i2,v),-i9)))","a(+u-(g(a(+c(i12,v),+i4))),-g(a(-c(i12,v),-i4)))","a(+u-(g(a(+c(i13,v),-i5))),-g(a(+c(i15,v),-i10)),-g(a(-c(i14,v),-i10)))","a(+u-(g(a(+c(i14,v),-i4))),-g(a(+c(i12,v),-i15)))","a(+u-(g(a(+c(i2,v),+i2))),-g(a(-i6,-v)))","a(+u-(g(a(+c(i2,v),+i4))),-i2)","a(+u-(g(a(+c(i3,v),+i2))),-g(a(-c(i2,v),-i5)))","a(+u-(g(a(+c(i3,v),-i7))),-g(a(+c(i5,v),-i9)))","a(+u-(g(a(+c(i4,v),+i3))),-g(a(+c(i9,v),-i4)))","a(+u-(g(a(+c(i4,v),+i4))),-g(a(+c(i6,v),-i5)))","a(+u-(g(a(+c(i4,v),-i2))),-g(a(-c(i2,v),-i7)))","a(+u-(g(a(+c(i4,v),-i4))),-c(i9,v))","a(+u-(g(a(+c(i4,v),-i4))),-g(a(+i4,-c(i7,v))))","a(+u-(g(a(+c(i4,v),-i7))),-i7)","a(+u-(g(a(+c(i4,v),-i8))),-g(a(+c(i4,v),+i1)))","a(+u-(g(a(+c(i4,v),-i9))),-g(a(+i7,-c(i4,v))))","a(+u-(g(a(+c(i5,v),+i10))),-g(a(+i4,-c(i10,v))))","a(+u-(g(a(+c(i5,v),+i2))),-g(a(-c(i3,v),-i5)))","a(+u-(g(a(+c(i5,v),-i1))),-i9)","a(+u-(g(a(+c(i5,v),-i15))),-g(a(+c(i6,v),-i15)))","a(+u-(g(a(+c(i5,v),-i3))),-i3)","a(+u-(g(a(+c(i5,v),-i6))),-c(i2,v))","a(+u-(g(a(+c(i5,v),-i6))),-g(a(-c(i8,v),-c(i8,v),-i5)))","a(+u-(g(a(+c(i5,v),-i7))),-g(a(+v,-i8)))","a(+u-(g(a(+c(i6,v),+i14))),-g(a(+c(i9,v),+i1)),-g(a(-c(i15,v),-i9)))","a(+u-(g(a(+c(i6,v),+i3))),-g(a(+c(i7,v),-i6)))","a(+u-(g(a(+c(i6,v),+i4))),-g(a(-c(i3,v),-i13)))","a(+u-(g(a(+c(i6,v),+i8))),-g(a(+c(i6,v),+i3)))","a(+u-(g(a(+c(i6,v),-i11))),-g(a(-c(i4,v),-i6)),-i8)","a(+u-(g(a(+c(i6,v),-i3))),-i1)","a(+u-(g(a(+c(i6,v),-i8))),-g(a(-c(i4,v),-i6)))","a(+u-(g(a(+c(i7,v),-i1))),-g(a(+c(i7,v),-i3)))","a(+u-(g(a(+c(i8,v),+i4))),-g(a(-c(i7,v),-i7)))","a(+u-(g(a(+c(i8,v),+i8))),-i1)","a(+u-(g(a(+c(i8,v),-i9))),+v)","a(+u-(g(a(+c(i8,v),-i9))),-g(a(+i1,-v)))","a(+u-(g(a(+c(i9,v),-i1))),-g(a(+c(i5,v),-i11)),-g(a(+i9,-c(i2,v))))","a(+u-(g(a(+c(i9,v),-i9))),-g(a(+c(i4,v),-c(i9,v),-i7)))","a(+u-(g(a(+i1,-c(i7,v)))),-g(a(+c(i8,v),-i6)))","a(+u-(g(a(+i1,-v))),-g(a(+i1,-c(i9,v))))","a(+u-(g(a(+i1,-v))),-v)","a(+u-(g(a(+i10,-c(i10,v)))),-g(a(+i12,-c(i8,v))))","a(+u-(g(a(+i11,-c(i11,v)))),-g(a(+c(i7,v),-i4)))","a(+u-(g(a(+i12,-c(i5,v)))),-g(a(+c(i10,v),-i15)))","a(+u-(g(a(+i14,-c(i14,v)))),-g(a(+c(i14,v),-i14)))","a(+u-(g(a(+i15,-c(f(i5,i6),v)))),-g(a(+c(f(i3,i2),v),-i9)))","a(+u-(g(a(+i15,-c(i3,v)))),-c(i8,v),-g(a(+i5,-c(i10,v))))","a(+u-(g(a(+i2,-c(i2,v)))),-g(a(+c(i2,v),-i3)))","a(+u-(g(a(+i2,-c(i5,v)))),-i1)","a(+u-(g(a(+i2,-c(i9,v)))),-g(a(+c(i9,v),-i5)))","a(+u-(g(a(+i3,-c(i11,v)))),-g(a(+c(i2,v),+i12)))","a(+u-(g(a(+i3,-c(i11,v)))),-g(a(+i12,-c(i4,v))))","a(+u-(g(a(+i3,-c(i2,v)))),-g(a(+c(i3,v),-i7)))","a(+u-(g(a(+i4,-c(i4,v)))),-g(a(+v,-i3)))","a(+u-(g(a(+i4,-c(i5,v)))),-g(a(-c(i8,v),-i10)),-i9)","a(+u-(g(a(+i5,-c(i8,v)))),+v)","a(+u-(g(a(+i6,-c(f(i2,i3),v)))),-g(a(+c(f(i7,i4),v),+i2)))","a(+u-(g(a(+i6,-c(i14,v)))),-g(a(+c(i14,v),-i10)))","a(+u-(g(a(+i7,-c(i12,v)))),-c(i7,v))","a(+u-(g(a(+i7,-c(i8,v)))),-i5)","a(+u-(g(a(+i8,-c(i3,v)))),-g(a(-c(i3,v),-i2)))","a(+u-(g(a(+i8,-c(i5,v)))),-g(a(+i14,+v)))","a(+u-(g(a(+i8,-c(i6,v)))),-g(a(+c(i11,v),-i10)),-g(a(+c(i3,v),-i4)))","a(+u-(g(a(+i9,-c(i9,v)))),-c(i7,v))","a(+u-(g(a(+i9,-c(i9,v)))),-g(a(+v,-i1)))","a(+u-(g(a(+v,-i13))),-i1)","a(+u-(g(a(+v,-i2))),-c(i3,v))","a(+u-(g(a(+v,-i2))),-g(a(+i6,-c(f(i3,i5),v))))","a(+u-(g(a(-c(f(i5,i6),v),-i2))),-g(a(+c(f(i5,i3),v),+i3,-i6)))","a(+u-(g(a(-c(f(i7,i6),v),-i8))),-g(a(+i9,-c(f(i5,i6),v))))","a(+u-(g(a(-c(f(i9,i2),v),-i13))),-g(a(-c(f(i1,i2),v),-i7)))","a(+u-(g(a(-c(i11,v),-i11))),-c(i11,v))","a(+u-(g(a(-c(i12,v),-i6))),-c(i11,v))","a(+u-(g(a(-c(i13,v),-i12))),-i12)","a(+u-(g(a(-c(i14,v),-i4))),-i4)","a(+u-(g(a(-c(i2,v),-i4))),-g(a(+c(i2,v),+i4)))","a(+u-(g(a(-c(i2,v),-i6))),-i11)","a(+u-(g(a(-c(i3,v),-i3))),-c(i6,v))","a(+u-(g(a(-c(i4,v),-i3))),-c(i7,v))","a(+u-(g(a(-c(i5,v),-i5))),-g(a(+i7,-c(i8,v))))","a(+u-(g(a(-c(i6,v),-i1))),-i9)","a(+u-(g(a(-c(i6,v),-i2))),-c(i8,v))","a(+u-(g(a(-c(i6,v),-i2))),-g(a(+c(i10,v),+i1)),-g(a(-c(i5,v),-i10)))","a(+u-(g(a(-c(i6,v),-i2))),-i5)","a(+u-(g(a(-c(i6,v),-i6))),-i8)","a(+u-(g(a(-c(i7,v),-i7))),-c(i9,v))","a(+u-(g(a(-c(i7,v),-i8))),-i8)","a(+u-(g(a(-c(i8,v),-i11))),-g(a(+c(i11,v),-i5)))","a(+u-(g(a(-c(i8,v),-i2))),-g(a(+c(i8,v),+i2)))","a(+u-(g(a(-c(i8,v),-i3))),-g(a(+i8,-c(i9,v))))","a(+u-(g(a(-c(i8,v),-i5))),-g(a(+i8,-v)))","a(+u-(g(a(-c(i8,v),-i7))),-i8)","a(+u-(g(a(-i2,-v))),-i3)","a(+u-(g(a(-i9,-v))),-v)","a(+u-(i10),-g(a(+c(i12,v),-i9)),-g(a(+c(i14,v),-i10)))","a(+u-(i10),-g(a(-c(i12,v),-i10)))","a(+u-(i10),-g(a(-c(i3,v),-i11)))","a(+u-(i11),-c(f(i3,i10),v),-i12,-u-(c(f(i7,i8),v)))","a(+u-(i11),-c(i11,v),-c(i13,v),-i3)","a(+u-(i11),-c(i12,v),-c(i13,v),-i20)","a(+u-(i11),-g(a(-c(i3,v),-i11)),-i2)","a(+u-(i12),+v,-i15)","a(+u-(i12),-c(i12,v),-c(i14,v),-i12)","a(+u-(i13),-c(f(i8,i9),v),-f(i4,i3),-u-(c(f(i11,i12),v)))","a(+u-(i15),-c(i10,v),-c(i13,v),-i6)","a(+u-(i15),-c(i15,v),-c(i5,v),-i10)","a(+u-(i17),+v,-i19)","a(+u-(i2),-c(i9,v),-i5)","a(+u-(i20),-c(i15,v),-c(i19,v),-i10)","a(+u-(i20),-c(i16,v),-i20)","a(+u-(i3),-c(i12,v),-c(i2,v),-i13)","a(+u-(i3),-c(i8,v),-i1)","a(+u-(i4),-c(i2,v),-i5)","a(+u-(i4),-c(i4,v),-i12)","a(+u-(i4),-c(i7,v),-f(i9,i5),-u-(c(f(i7,i3),v)))","a(+u-(i4),-c(i8,v),-i9)","a(+u-(i5),+u-(v),-f(i13,i12))","a(+u-(i5),+v,-i9)","a(+u-(i5),-g(a(+c(i11,v),-i12)),-g(a(+c(i7,v),-i10)))","a(+u-(i5),-g(a(+c(i5,v),+i9)))","a(+u-(i5),-g(a(+i15,-c(i6,v))),-g(a(-c(i7,v),-i3)))","a(+u-(i5),-g(a(+i4,-c(i8,v))))","a(+u-(i5),-g(a(+v,-i9)))","a(+u-(i5),-g(a(-c(i3,v),-i3)))","a(+u-(i6),-c(i2,v),-i11)","a(+u-(i6),-c(i7,v),-c(i8,v),-i3)","a(+u-(i7),-g(a(+c(i8,v),-i8)))","a(+u-(i8),-c(i12,v),-i6)","a(+u-(i9),+v,-i3)","a(+u-(i9),-g(a(+c(i7,v),-i9)))","a(+u-(i9),-g(a(+i2,-c(i9,v))))","a(+u-(v),-c(i11,v),-i2,-i6)","a(+u-(v),-c(i3,v),-c(i4,v))","a(+u-(v),-c(i4,v),-i3,-i6)","a(+u-(v),-c(i5,v),-c(i8,v))","a(+u-(v),-c(i6,v))","a(+u-(v),-g(a(+c(i8,v),-i4)))","a(+u-(v),-g(a(+i2,-c(f(i1,i6),v))))","a(+u-(v),-g(a(+i9,-c(i3,v))))","a(+v,-c(i6,v))","a(+v,-c(i9,v))","a(+v,-g(a(+c(i7,v),-i6)))","a(+v,-u-(c(i4,v)))","a(+v,-u-(c(i9,v)))","m(f(a(+c(i10,v),-i11),i4),u-(i4))","m(f(a(+c(i11,v),-i1),i9),u-(i5))","m(f(a(+c(i11,v),-i6),i4),i4)","m(f(a(+c(i12,v),+i15),i2),u-(i8))","m(f(a(+c(i12,v),-i15),i5),i5)","m(f(a(+c(i15,v),+i1),i2),i5)","m(f(a(+c(i15,v),-i14),i5),i10)","m(f(a(+c(i15,v),-i7),i11),u-(i3))","m(f(a(+c(i2,v),+i1),i3),u-(i3))","m(f(a(+c(i2,v),+i4),i9),u-(i9))","m(f(a(+c(i2,v),+i5),i9),i2)","m(f(a(+c(i2,v),+i8),i7),u-(i2))","m(f(a(+c(i2,v),-i1),i7),u-(i7))","m(f(a(+c(i2,v),-i11),i5),i5)","m(f(a(+c(i2,v),-i3),i8),i8)","m(f(a(+c(i2,v),-i6),i5),i5)","m(f(a(+c(i2,v),-i6),i7),u-(i7))","m(f(a(+c(i2,v),-i7),i6),i6)","m(f(a(+c(i2,v),-i9),i6),u-(i6))","m(f(a(+c(i3,v),+i1),i8),i8)","m(f(a(+c(i3,v),+i4),i6),u-(i6))","m(f(a(+c(i3,v),+i5),i7),u-(i7))","m(f(a(+c(i3,v),+i8),i6),u-(i6))","m(f(a(+c(i3,v),+i8),i7),i7)","m(f(a(+c(i3,v),+i8),i9),u-(i12))","m(f(a(+c(i3,v),-i11),i8),u-(i3))","m(f(a(+c(i3,v),-i12),i2),u-(i4))","m(f(a(+c(i3,v),-i14),i7),u-(i11))","m(f(a(+c(i3,v),-i2),i5),i5)","m(f(a(+c(i3,v),-i5),i2),i8)","m(f(a(+c(i3,v),-i5),i7),i7)","m(f(a(+c(i3,v),-i6),i4),u-(i4))","m(f(a(+c(i4,v),+i1),i2),i2)","m(f(a(+c(i4,v),+i2),i9),i9)","m(f(a(+c(i4,v),+i3),i6),u-(i6))","m(f(a(+c(i4,v),+i7),i8),i8)","m(f(a(+c(i4,v),+i8),i9),i9)","m(f(a(+c(i4,v),+i9),i9),u-(i9))","m(f(a(+c(i4,v),-i1),i8),u-(i6))","m(f(a(+c(i4,v),-i7),i8),u-(i8))","m(f(a(+c(i4,v),-i9),i5),i5)","m(f(a(+c(i5,v),+i1),i11),u-(i5))","m(f(a(+c(i5,v),+i10),i2),u-(i4))","m(f(a(+c(i5,v),+i2),i7),i7)","m(f(a(+c(i5,v),+i3),i4),i4)","m(f(a(+c(i5,v),+i3),i7),i6)","m(f(a(+c(i5,v),+i7),i3),i3)","m(f(a(+c(i5,v),-i10),i7),u-(i5))","m(f(a(+c(i5,v),-i3),i6),u-(i6))","m(f(a(+c(i5,v),-i6),i6),u-(i3))","m(f(a(+c(i5,v),-i8),i5),i5)","m(f(a(+c(i6,v),+i1),i12),u-(i8))","m(f(a(+c(i6,v),+i4),i5),u-(i2))","m(f(a(+c(i6,v),+i6),i5),u-(i5))","m(f(a(+c(i6,v),+i7),i5),i5)","m(f(a(+c(i6,v),+i8),i7),i7)","m(f(a(+c(i6,v),-i12),i7),i3)","m(f(a(+c(i6,v),-i3),i7),u-(i7))","m(f(a(+c(i6,v),-i4),i3),i6)","m(f(a(+c(i6,v),-i5),i9),u-(i9))","m(f(a(+c(i7,v),+i1),i4),i4)","m(f(a(+c(i7,v),+i1),i6),i6)","m(f(a(+c(i7,v),+i3),i9),i9)","m(f(a(+c(i7,v),+i4),i2),i2)","m(f(a(+c(i7,v),-i2),i2),u-(i9))","m(f(a(+c(i7,v),-i2),i7),i7)","m(f(a(+c(i7,v),-i3),i11),u-(i9))","m(f(a(+c(i7,v),-i4),i7),i7)","m(f(a(+c(i7,v),-i5),i2),i2)","m(f(a(+c(i7,v),-i6),i3),i9)","m(f(a(+c(i7,v),-i9),i2),i2)","m(f(a(+c(i8,v),+i3),i8),u-(i7))","m(f(a(+c(i8,v),+i9),i9),u-(i3))","m(f(a(+c(i8,v),-i7),i5),i5)","m(f(a(+c(i8,v),-i7),i5),u-(i5))","m(f(a(+c(i8,v),-i9),i3),u-(i7))","m(f(a(+c(i8,v),-i9),i9),u-(i4))","m(f(a(+c(i9,v),+i1),i3),i3)","m(f(a(+c(i9,v),+i3),i4),u-(i3))","m(f(a(+c(i9,v),+i5),i2),u-(i8))","m(f(a(+c(i9,v),+i5),i4),u-(i4))","m(f(a(+c(i9,v),+i6),i5),u-(i5))","m(f(a(+c(i9,v),-i10),i9),u-(i6))","m(f(a(+c(i9,v),-i13),i2),u-(i12))","m(f(a(+c(i9,v),-i4),i6),u-(i6))","m(f(a(+c(i9,v),-i5),i6),u-(i6))","m(f(a(+c(i9,v),-i7),i4),i8)","m(f(a(+c(i9,v),-i7),i9),u-(i9))","m(f(a(+c(i9,v),-i8),i3),i9)","m(f(a(+c(i9,v),-i9),i11),u-(i9))","m(f(a(+i1,-c(i5,v)),i11),u-(i11))","m(f(a(+i1,-c(i5,v)),i2),i4)","m(f(a(+i10,-c(i3,v)),i10),i6)","m(f(a(+i10,-c(i8,v)),i9),u-(i5))","m(f(a(+i10,-c(i9,v)),i7),i7)","m(f(a(+i11,-c(i10,v)),i5),i6)","m(f(a(+i11,-c(i12,v)),i12),u-(i3))","m(f(a(+i12,-c(i13,v)),i8),u-(i6))","m(f(a(+i14,-c(i13,v)),i6),i12)","m(f(a(+i14,-c(i2,v)),i5),i10)","m(f(a(+i15,-c(i2,v)),i3),u-(i11))","m(f(a(+i15,-c(i6,v)),i5),u-(i5))","m(f(a(+i15,-c(i8,v)),i7),u-(i7))","m(f(a(+i2,+v),i5),u-(i6))","m(f(a(+i2,-c(i7,v)),i8),i4)","m(f(a(+i3,+v),i9),i9)","m(f(a(+i3,-c(i6,v)),i11),u-(i9))","m(f(a(+i4,-c(i14,v)),i9),i9)","m(f(a(+i4,-c(i9,v)),i4),u-(i8))","m(f(a(+i5,+v),i8),u-(i8))","m(f(a(+i5,-c(i9,v)),i5),i6)","m(f(a(+i6,+v),i2),u-(i8))","m(f(a(+i6,-c(i7,v)),i3),i9)","m(f(a(+i6,-c(i9,v)),i8),i8)","m(f(a(+i7,-c(i12,v)),i8),u-(i8))","m(f(a(+i7,-c(i15,v)),i6),i12)","m(f(a(+i7,-c(i6,v)),i8),i8)","m(f(a(+i7,-c(i7,v)),i6),i6)","m(f(a(+i8,-c(i13,v)),i6),u-(i9))","m(f(a(+i8,-c(i5,v)),i3),u-(i3))","m(f(a(+i8,-c(i5,v)),i7),u-(i2))","m(f(a(+i8,-c(i9,v)),i8),i7)","m(f(a(+v,-i2),i3),i3)","m(f(a(+v,-i2),i7),i7)","m(f(a(+v,-i2),i8),i8)","m(f(a(+v,-i3),i8),u-(i8))","m(f(a(+v,-i4),i8),i8)","m(f(a(+v,-i7),i3),u-(i3))","m(f(a(+v,-i8),i4),u-(i4))","m(f(a(-c(i11,v),-i4),i6),i12)","m(f(a(-c(i12,v),-i15),i8),i4)","m(f(a(-c(i13,v),-i6),i5),i10)","m(f(a(-c(i2,v),-i9),i6),u-(i8))","m(f(a(-c(i3,v),-i11),i5),u-(i10))","m(f(a(-c(i3,v),-i7),i11),u-(i6))","m(f(a(-c(i3,v),-i8),i3),i9)","m(f(a(-c(i3,v),-i8),i8),u-(i6))","m(f(a(-c(i4,v),-i1),i6),i6)","m(f(a(-c(i4,v),-i9),i7),i8)","m(f(a(-c(i5,v),-i2),i2),i12)","m(f(a(-c(i5,v),-i2),i7),u-(i4))","m(f(a(-c(i5,v),-i4),i4),i10)","m(f(a(-c(i6,v),-i7),i12),i10)","m(f(a(-c(i6,v),-i7),i9),i9)","m(f(a(-c(i7,v),-i10),i5),u-(i5))","m(f(a(-c(i7,v),-i4),i4),u-(i4))","m(f(a(-c(i8,v),-i1),i5),u-(i8))","m(f(a(-c(i8,v),-i14),i7),i5)","m(f(a(-c(i8,v),-i2),i3),i9)","m(f(a(-c(i8,v),-i8),i9),u-(i11))","m(f(a(-i3,-v),i5),i5)","m(f(a(-i5,-v),i4),i7)","m(f(a(-i8,-v),i12),u-(i11))","m(g(a(+c(i10,v),+i3)),i6)","m(g(a(+c(i10,v),-i5)),i4)","m(g(a(+c(i10,v),-i5)),u-(i3))","m(g(a(+c(i11,v),+i13)),u-(i5))","m(g(a(+c(i11,v),+i14)),u-(i5))","m(g(a(+c(i11,v),+i19)),u-(i5))","m(g(a(+c(i11,v),+i7)),i7)","m(g(a(+c(i11,v),-i13)),u-(i5))","m(g(a(+c(i11,v),-i17)),u-(i2))","m(g(a(+c(i12,v),-i14)),u-(i3))","m(g(a(+c(i12,v),-i2)),i5)","m(g(a(+c(i12,v),-i22)),i2)","m(g(a(+c(i13,v),+i9)),i3)","m(g(a(+c(i13,v),-i10)),u-(i6))","m(g(a(+c(i13,v),-i19)),u-(i5))","m(g(a(+c(i13,v),-i4)),u-(i4))","m(g(a(+c(i14,v),+i1)),i6)","m(g(a(+c(i14,v),-i23)),i3)","m(g(a(+c(i15,v),+i14)),u-(i6))","m(g(a(+c(i15,v),-i7)),u-(i4))","m(g(a(+c(i16,v),+i15)),u-(i4))","m(g(a(+c(i16,v),+i19)),u-(i4))","m(g(a(+c(i16,v),-i10)),u-(i6))","m(g(a(+c(i17,v),+i1)),u-(i5))","m(g(a(+c(i17,v),-i5)),u-(i2))","m(g(a(+c(i18,v),+i21)),i3)","m(g(a(+c(i19,v),-i2)),i3)","m(g(a(+c(i2,v),+i11)),i6)","m(g(a(+c(i2,v),+i2)),u-(i7))","m(g(a(+c(i2,v),+i4)),i4)","m(g(a(+c(i2,v),+i4)),u-(i5))","m(g(a(+c(i2,v),+i9)),i5)","m(g(a(+c(i2,v),+i9)),u-(i3))","m(g(a(+c(i2,v),-i12)),u-(i4))","m(g(a(+c(i2,v),-i13)),u-(i7))","m(g(a(+c(i2,v),-i3)),i5)","m(g(a(+c(i2,v),-i3)),u-(i8))","m(g(a(+c(i2,v),-i4)),u-(i3))","m(g(a(+c(i2,v),-i9)),u-(i4))","m(g(a(+c(i3,v),+i1)),u-(i4))","m(g(a(+c(i3,v),+i18)),u-(i5))","m(g(a(+c(i3,v),+i2)),i2)","m(g(a(+c(i3,v),+i3)),i3)","m(g(a(+c(i3,v),+i3)),u-(i8))","m(g(a(+c(i3,v),+i7)),i3)","m(g(a(+c(i3,v),+i8)),i9)","m(g(a(+c(i3,v),-i12)),i3)","m(g(a(+c(i3,v),-i16)),i4)","m(g(a(+c(i3,v),-i4)),u-(i6))","m(g(a(+c(i3,v),-i6)),i2)","m(g(a(+c(i3,v),-i8)),u-(i4))","m(g(a(+c(i4,v),+i13)),i7)","m(g(a(+c(i4,v),+i5)),u-(i9))","m(g(a(+c(i4,v),+i6)),u-(i7))","m(g(a(+c(i4,v),+i8)),i2)","m(g(a(+c(i4,v),+i9)),i2)","m(g(a(+c(i4,v),-i1)),i6)","m(g(a(+c(i4,v),-i1)),u-(i4))","m(g(a(+c(i4,v),-i15)),i5)","m(g(a(+c(i4,v),-i2)),i3)","m(g(a(+c(i4,v),-i9)),i8)","m(g(a(+c(i4,v),-i9)),u-(i2))","m(g(a(+c(i5,v),+i11)),u-(i2))","m(g(a(+c(i5,v),+i12)),i2)","m(g(a(+c(i5,v),+i20)),i3)","m(g(a(+c(i5,v),+i4)),u-(i3))","m(g(a(+c(i5,v),+i8)),i5)","m(g(a(+c(i5,v),-i1)),i4)","m(g(a(+c(i5,v),-i10)),i7)","m(g(a(+c(i5,v),-i15)),i4)","m(g(a(+c(i5,v),-i15)),u-(i6))","m(g(a(+c(i5,v),-i3)),u-(i2))","m(g(a(+c(i5,v),-i8)),u-(i3))","m(g(a(+c(i6,v),+i4)),u-(i4))","m(g(a(+c(i6,v),+i5)),u-(i5))","m(g(a(+c(i6,v),+i6)),i9)","m(g(a(+c(i6,v),+i9)),i5)","m(g(a(+c(i6,v),-i17)),u-(i2))","m(g(a(+c(i6,v),-i2)),i2)","m(g(a(+c(i6,v),-i3)),i5)","m(g(a(+c(i6,v),-i5)),i4)","m(g(a(+c(i6,v),-i6)),i2)","m(g(a(+c(i6,v),-i8)),i9)","m(g(a(+c(i6,v),-i9)),i7)","m(g(a(+c(i6,v),-i9)),u-(i2))","m(g(a(+c(i7,v),+i4)),i4)","m(g(a(+c(i7,v),+i7)),u-(i2))","m(g(a(+c(i7,v),+i8)),u-(i8))","m(g(a(+c(i7,v),-i11)),i8)","m(g(a(+c(i7,v),-i2)),u-(i8))","m(g(a(+c(i7,v),-i5)),i7)","m(g(a(+c(i7,v),-i9)),i6)","m(g(a(+c(i8,v),+i10)),u-(i8))","m(g(a(+c(i8,v),+i11)),i7)","m(g(a(+c(i8,v),+i12)),u-(i7))","m(g(a(+c(i8,v),+i2)),u-(i4))","m(g(a(+c(i8,v),+i5)),u-(i6))","m(g(a(+c(i8,v),+i6)),u-(i4))","m(g(a(+c(i8,v),+i9)),u-(i5))","m(g(a(+c(i8,v),-i1)),i8)","m(g(a(+c(i8,v),-i10)),u-(i5))","m(g(a(+c(i8,v),-i11)),i2)","m(g(a(+c(i8,v),-i4)),i7)","m(g(a(+c(i8,v),-i5)),u-(i9))","m(g(a(+c(i8,v),-i7)),i7)","m(g(a(+c(i9,v),+i11)),u-(i6))","m(g(a(+c(i9,v),+i12)),i8)","m(g(a(+c(i9,v),+i3)),i8)","m(g(a(+c(i9,v),+i6)),u-(i5))","m(g(a(+c(i9,v),-i1)),i2)","m(g(a(+c(i9,v),-i2)),i4)","m(g(a(+c(i9,v),-i4)),i7)","m(g(a(+c(i9,v),-i5)),u-(i8))","m(g(a(+c(i9,v),-i6)),u-(i2))","m(g(a(+i1,+v)),i5)","m(g(a(+i1,-c(i4,v))),i2)","m(g(a(+i1,-c(i4,v))),u-(i6))","m(g(a(+i1,-c(i5,v))),i5)","m(g(a(+i1,-c(i5,v))),u-(i5))","m(g(a(+i1,-c(i7,v))),i2)","m(g(a(+i1,-c(i9,v))),i3)","m(g(a(+i1,-c(i9,v))),u-(i9))","m(g(a(+i10,-c(i5,v))),i6)","m(g(a(+i10,-c(i7,v))),i2)","m(g(a(+i10,-c(i7,v))),i4)","m(g(a(+i10,-c(i8,v))),u-(i4))","m(g(a(+i11,+v)),i8)","m(g(a(+i11,-c(i2,v))),u-(i2))","m(g(a(+i11,-c(i5,v))),u-(i6))","m(g(a(+i11,-c(i5,v))),u-(i8))","m(g(a(+i11,-c(i6,v))),i8)","m(g(a(+i11,-c(i7,v))),i9)","m(g(a(+i12,-c(i2,v))),i8)","m(g(a(+i13,-c(i12,v))),i3)","m(g(a(+i13,-c(i8,v))),i2)","m(g(a(+i14,-c(i15,v))),i5)","m(g(a(+i14,-c(i9,v))),u-(i2))","m(g(a(+i16,-c(i10,v))),u-(i3))","m(g(a(+i17,-c(i11,v))),i2)","m(g(a(+i17,-v)),u-(i2))","m(g(a(+i18,-c(i16,v))),u-(i3))","m(g(a(+i18,-c(i7,v))),i5)","m(g(a(+i19,-c(i13,v))),u-(i3))","m(g(a(+i19,-c(i2,v))),i4)","m(g(a(+i19,-c(i5,v))),i4)","m(g(a(+i2,-c(i4,v))),i9)","m(g(a(+i2,-c(i7,v))),u-(i9))","m(g(a(+i24,-c(i16,v))),u-(i4))","m(g(a(+i3,-c(i13,v))),u-(i4))","m(g(a(+i3,-c(i2,v))),u-(i5))","m(g(a(+i3,-c(i5,v))),u-(i2))","m(g(a(+i3,-c(i6,v))),u-(i5))","m(g(a(+i3,-c(i7,v))),i3)","m(g(a(+i3,-c(i8,v))),u-(i4))","m(g(a(+i3,-c(i9,v))),u-(i2))","m(g(a(+i3,-c(i9,v))),u-(i9))","m(g(a(+i4,-c(i12,v))),i8)","m(g(a(+i4,-c(i14,v))),u-(i2))","m(g(a(+i4,-c(i2,v))),i3)","m(g(a(+i4,-c(i5,v))),u-(i9))","m(g(a(+i4,-c(i7,v))),i2)","m(g(a(+i4,-c(i9,v))),u-(i4))","m(g(a(+i4,-v)),i2)","m(g(a(+i4,-v)),u-(i2))","m(g(a(+i5,+v)),i5)","m(g(a(+i5,-c(i6,v))),i2)","m(g(a(+i5,-c(i8,v))),i3)","m(g(a(+i5,-c(i8,v))),u-(i4))","m(g(a(+i6,+v)),i2)","m(g(a(+i6,-c(i11,v))),u-(i9))","m(g(a(+i6,-c(i7,v))),u-(i8))","m(g(a(+i6,-v)),i4)","m(g(a(+i7,+v)),u-(i4))","m(g(a(+i7,-c(i12,v))),u-(i8))","m(g(a(+i7,-c(i3,v))),u-(i4))","m(g(a(+i7,-c(i4,v))),u-(i2))","m(g(a(+i7,-c(i5,v))),i3)","m(g(a(+i7,-c(i5,v))),u-(i5))","m(g(a(+i7,-c(i9,v))),i3)","m(g(a(+i8,+v)),i3)","m(g(a(+i8,-c(i2,v))),i6)","m(g(a(+i8,-c(i3,v))),i3)","m(g(a(+i8,-c(i7,v))),i4)","m(g(a(+i8,-c(i7,v))),i7)","m(g(a(+i8,-c(i8,v))),u-(i5))","m(g(a(+i8,-v)),i9)","m(g(a(+i9,+v)),i2)","m(g(a(+i9,-c(i11,v))),i3)","m(g(a(+i9,-c(i12,v))),i7)","m(g(a(+i9,-c(i2,v))),u-(i7))","m(g(a(+i9,-c(i3,v))),i8)","m(g(a(+i9,-c(i4,v))),u-(i9))","m(g(a(+i9,-v)),u-(i2))","m(g(a(+v,-i1)),u-(i4))","m(g(a(+v,-i2)),u-(i3))","m(g(a(+v,-i2)),u-(i9))","m(g(a(+v,-i20)),u-(i3))","m(g(a(+v,-i3)),i4)","m(g(a(+v,-i5)),i4)","m(g(a(+v,-i7)),u-(i7))","m(g(a(-c(i10,v),-i14)),u-(i5))","m(g(a(-c(i10,v),-i16)),u-(i5))","m(g(a(-c(i10,v),-i17)),i4)","m(g(a(-c(i10,v),-i5)),i8)","m(g(a(-c(i11,v),-i1)),u-(i5))","m(g(a(-c(i11,v),-i16)),u-(i3))","m(g(a(-c(i11,v),-i3)),i9)","m(g(a(-c(i11,v),-i7)),i9)","m(g(a(-c(i12,v),-i12)),u-(i7))","m(g(a(-c(i12,v),-i2)),u-(i7))","m(g(a(-c(i13,v),-i20)),u-(i2))","m(g(a(-c(i13,v),-i3)),u-(i3))","m(g(a(-c(i14,v),-i16)),i6)","m(g(a(-c(i14,v),-i20)),i2)","m(g(a(-c(i15,v),-i17)),i4)","m(g(a(-c(i15,v),-i7)),u-(i6))","m(g(a(-c(i16,v),-i1)),u-(i6))","m(g(a(-c(i16,v),-i12)),i2)","m(g(a(-c(i17,v),-i23)),i3)","m(g(a(-c(i18,v),-i11)),i3)","m(g(a(-c(i19,v),-i13)),i3)","m(g(a(-c(i19,v),-i19)),i2)","m(g(a(-c(i2,v),-i10)),i6)","m(g(a(-c(i2,v),-i13)),u-(i7))","m(g(a(-c(i2,v),-i14)),u-(i6))","m(g(a(-c(i2,v),-i2)),u-(i4))","m(g(a(-c(i2,v),-i4)),i5)","m(g(a(-c(i2,v),-i5)),u-(i7))","m(g(a(-c(i3,v),-i13)),u-(i5))","m(g(a(-c(i3,v),-i15)),i2)","m(g(a(-c(i3,v),-i2)),i8)","m(g(a(-c(i3,v),-i6)),i7)","m(g(a(-c(i3,v),-i6)),i8)","m(g(a(-c(i3,v),-i6)),u-(i3))","m(g(a(-c(i3,v),-i6)),u-(i9))","m(g(a(-c(i3,v),-i7)),i5)","m(g(a(-c(i4,v),-i1)),i6)","m(g(a(-c(i4,v),-i1)),i7)","m(g(a(-c(i4,v),-i10)),u-(i6))","m(g(a(-c(i4,v),-i12)),u-(i7))","m(g(a(-c(i4,v),-i14)),u-(i6))","m(g(a(-c(i4,v),-i16)),u-(i5))","m(g(a(-c(i4,v),-i2)),i2)","m(g(a(-c(i4,v),-i7)),u-(i5))","m(g(a(-c(i4,v),-i8)),u-(i4))","m(g(a(-c(i4,v),-i8)),u-(i9))","m(g(a(-c(i5,v),-i11)),u-(i5))","m(g(a(-c(i5,v),-i3)),i9)","m(g(a(-c(i5,v),-i5)),u-(i5))","m(g(a(-c(i6,v),-i3)),i3)","m(g(a(-c(i6,v),-i5)),i3)","m(g(a(-c(i6,v),-i6)),i3)","m(g(a(-c(i6,v),-i7)),i9)","m(g(a(-c(i6,v),-i9)),i6)","m(g(a(-c(i7,v),-i1)),i4)","m(g(a(-c(i7,v),-i2)),u-(i5))","m(g(a(-c(i7,v),-i2)),u-(i8))","m(g(a(-c(i7,v),-i3)),u-(i9))","m(g(a(-c(i7,v),-i4)),u-(i3))","m(g(a(-c(i8,v),-i10)),u-(i7))","m(g(a(-c(i8,v),-i11)),i8)","m(g(a(-c(i8,v),-i12)),i5)","m(g(a(-c(i8,v),-i2)),u-(i4))","m(g(a(-c(i9,v),-i1)),i3)","m(g(a(-c(i9,v),-i1)),u-(i7))","m(g(a(-c(i9,v),-i11)),i3)","m(g(a(-c(i9,v),-i5)),i2)","m(g(a(-c(i9,v),-i6)),i5)","m(g(a(-c(i9,v),-i7)),u-(i3))","m(g(a(-c(i9,v),-i8)),i8)","m(g(a(-c(i9,v),-i8)),u-(i4))","m(g(a(-i10,-v)),i6)","m(g(a(-i10,-v)),u-(i3))","m(g(a(-i11,-v)),i5)","m(g(a(-i11,-v)),i7)","m(g(a(-i11,-v)),u-(i4))","m(g(a(-i15,-v)),i5)","m(g(a(-i16,-v)),u-(i4))","m(g(a(-i3,-v)),u-(i6))","m(g(a(-i6,-v)),u-(i3))","q(c(e12,v),i8)","q(c(e12,v),u-(i5))","q(c(e13,v),u-(e11))","q(c(e13,v),u-(i5))","q(c(e14,v),i5)","q(c(e15,v),f(i25,i2))","q(c(e15,v),u-(i5))","q(c(e16,v),i6)","q(c(e16,v),u-(i7))","q(c(e17,v),i5)","q(c(e18,v),u-(i9))","q(c(e23,v),u-(i5))","q(c(e25,v),f(i2,i3))","q(c(e25,v),f(i31,i4))","q(c(e25,v),u-(f(i22,i7)))","q(c(e28,v),f(i20,i3))","q(c(e29,v),e21)","q(c(e29,v),u-(f(i4,i5)))","q(c(e3,v),i3)","q(c(e4,v),u-(i5))","q(c(e6,v),i4)","q(c(e6,v),i5)","q(c(e8,v),i6)","q(c(e9,v),u-(i2))","q(c(e9,v),u-(i5))","q(c(f(i1,i2),v),f(i14,i3))","q(c(f(i1,i3),v),f(i5,i2))","q(c(f(i1,i6),v),f(i2,i7))","q(c(f(i10,i3),v),f(i13,i2))","q(c(f(i11,i8),v),u-(f(i7,i8)))","q(c(f(i11,i9),v),f(i1,i2))","q(c(f(i14,i9),v),i4)","q(c(f(i16,i3),v),f(i4,i5))","q(c(f(i17,i4),v),u-(f(i2,i3)))","q(c(f(i17,i6),v),u-(f(i3,i4)))","q(c(f(i18,i7),v),f(i6,i7))","q(c(f(i18,i7),v),u-(f(i4,i5)))","q(c(f(i2,i3),v),u-(f(i17,i3)))","q(c(f(i2,i3),v),u-(f(i9,i4)))","q(c(f(i2,i7),v),u-(f(i10,i3)))","q(c(f(i21,i2),v),u-(f(i27,i8)))","q(c(f(i22,i3),v),u-(f(i37,i3)))","q(c(f(i23,i6),v),u-(f(i3,i4)))","q(c(f(i23,i8),v),u-(f(i37,i8)))","q(c(f(i25,i2),v),u-(f(i27,i2)))","q(c(f(i25,i4),v),u-(i5))","q(c(f(i29,i4),v),f(i21,i2))","q(c(f(i29,i8),v),u-(f(i31,i8)))","q(c(f(i3,i2),v),f(i2,i3))","q(c(f(i3,i4),v),u-(f(i12,i5)))","q(c(f(i3,i4),v),u-(f(i7,i8)))","q(c(f(i3,i7),v),u-(f(i15,i8)))","q(c(f(i3,i8),v),u-(f(i12,i5)))","q(c(f(i30,i7),v),u-(i9))","q(c(f(i39,i5),v),i6)","q(c(f(i4,i3),v),u-(f(i1,i4)))","q(c(f(i4,i3),v),u-(i5))","q(c(f(i4,i5),v),f(i36,i7))","q(c(f(i4,i9),v),u-(i8))","q(c(f(i5,i6),v),f(i22,i9))","q(c(f(i5,i8),v),u-(f(i7,i6)))","q(c(f(i6,i7),v),i8)","q(c(f(i6,i7),v),u-(i9))","q(c(f(i8,i3),v),u-(f(i4,i7)))","q(c(f(i8,i9),v),u-(f(i23,i9)))","q(c(f(i8,i9),v),u-(f(i32,i7)))","q(c(f(i8,i9),v),u-(i4))","q(c(f(i8,i9),v),u-(i6))","q(c(f(i9,i2),v),u-(f(i5,i6)))","q(c(f(i9,i4),v),u-(i7))","q(c(f(i9,i5),v),u-(f(i2,i3)))","q(c(i10,v),i7)","q(c(i11,v),u-(i6))","q(c(i11,v),u-(i8))","q(c(i16,v),i5)","q(c(i16,v),u-(e8))","q(c(i17,v),i9)","q(c(i2,v),f(i2,i9))","q(c(i2,v),f(i5,i8))","q(c(i2,v),u-(f(i5,i6)))","q(c(i2,v),u-(i7))","q(c(i20,v),i9)","q(c(i21,v),f(i1,i2))","q(c(i22,v),u-(i7))","q(c(i24,v),i5)","q(c(i28,v),u-(f(i12,i5)))","q(c(i3,v),f(i7,i3))","q(c(i3,v),f(i9,i2))","q(c(i3,v),i9)","q(c(i31,v),u-(i8))","q(c(i32,v),u-(i7))","q(c(i32,v),u-(i9))","q(c(i36,v),f(i6,i7))","q(c(i41,v),u-(i5))","q(c(i5,v),f(i4,i5))","q(c(i6,v),u-(f(i2,i5)))","q(c(i9,v),u-(f(i26,i5)))","q(f(a(+c(i10,v),-i9),i5),u-(i2))","q(f(a(+c(i11,v),-i11),i8),f(i1,i8))","q(f(a(+c(i12,v),+i1),i6),i2)","q(f(a(+c(i12,v),+i11),i11),u-(f(i1,i4)))","q(f(a(+c(i12,v),+i5),i9),i10)","q(f(a(+c(i13,v),+i6),i2),f(i1,i2))","q(f(a(+c(i14,v),-i15),i7),i2)","q(f(a(+c(i15,v),+i5),i2),u-(i7))","q(f(a(+c(i15,v),-i8),i5),f(i3,i5))","q(f(a(+c(i2,v),+i5),i3),u-(f(i5,i9)))","q(f(a(+c(i2,v),+i7),i9),f(i1,i5))","q(f(a(+c(i3,v),+i11),i2),u-(f(i3,i2)))","q(f(a(+c(i3,v),+i4),i4),f(i1,i8))","q(f(a(+c(i3,v),-i2),i6),u-(i3))","q(f(a(+c(i3,v),-i8),i4),i2)","q(f(a(+c(i4,v),-i9),i3),i3)","q(f(a(+c(i5,v),+i4),i3),i3)","q(f(a(+c(i5,v),+i6),i3),u-(i2))","q(f(a(+c(i5,v),+i7),i4),u-(i2))","q(f(a(+c(i5,v),-i6),i2),u-(i3))","q(f(a(+c(i5,v),-i8),i2),i4)","q(f(a(+c(i5,v),-i8),i4),i2)","q(f(a(+c(i6,v),+i2),i3),i2)","q(f(a(+c(i7,v),+i12),i2),i6)","q(f(a(+c(i7,v),+i7),i5),i7)","q(f(a(+c(i7,v),+i8),i4),u-(i2))","q(f(a(+c(i7,v),+i9),i2),i2)","q(f(a(+c(i7,v),-i6),i7),u-(i2))","q(f(a(+c(i7,v),-i8),i8),i7)","q(f(a(+c(i7,v),-i9),i7),u-(i9))","q(f(a(+c(i8,v),+i1),i2),u-(i4))","q(f(a(+c(i8,v),+i1),i4),u-(i2))","q(f(a(+c(i8,v),+i3),i2),i4)","q(f(a(+c(i8,v),+i3),i2),u-(i2))","q(f(a(+c(i8,v),+i7),i4),u-(f(i1,i7)))","q(f(a(+c(i8,v),+i9),i4),u-(i2))","q(f(a(+c(i8,v),-i12),i9),f(i2,i3))","q(f(a(+c(i8,v),-i5),i4),i2)","q(f(a(+c(i8,v),-i9),i2),i4)","q(f(a(+c(i8,v),-i9),i3),i3)","q(f(a(+c(i9,v),+i10),i2),u-(f(i1,i9)))","q(f(a(+c(i9,v),+i10),i2),u-(f(i5,i6)))","q(f(a(+c(i9,v),+i14),i5),f(i3,i7))","q(f(a(+c(i9,v),+i4),i2),u-(i2))","q(f(a(+c(i9,v),-i1),i2),i4)","q(f(a(+c(i9,v),-i5),i3),u-(i3))","q(f(a(+c(i9,v),-i7),i3),u-(i3))","q(f(a(+c(i9,v),-i8),i4),u-(i2))","q(f(a(+c(i9,v),-i9),i5),i2)","q(f(a(+i11,-c(i11,v)),i2),i7)","q(f(a(+i12,+v),i6),u-(i2))","q(f(a(+i12,-c(i7,v)),i2),i3)","q(f(a(+i13,-c(i15,v)),i4),f(i3,i4))","q(f(a(+i15,-c(i4,v)),i10),i4)","q(f(a(+i15,-c(i9,v)),i8),u-(i2))","q(f(a(+i2,-c(i15,v)),i9),u-(i4))","q(f(a(+i3,-c(i9,v)),i10),u-(i2))","q(f(a(+i4,-c(i13,v)),i12),u-(f(i1,i8)))","q(f(a(+i7,-c(i11,v)),i2),f(i2,i7))","q(f(a(+i8,+v),i3),i3)","q(f(a(+i9,+v),i3),u-(i3))","q(f(a(+i9,+v),i4),i2)","q(f(a(+i9,-c(i12,v)),i4),i3)","q(f(a(+v,-i12),i8),u-(f(i1,i2)))","q(f(a(+v,-i7),i2),u-(i5))","q(f(a(+v,-i8),i6),u-(f(i2,i9)))","q(f(a(-c(i10,v),-i10),i9),u-(i5))","q(f(a(-c(i11,v),-i10),i5),u-(i2))","q(f(a(-c(i11,v),-i3),i2),u-(i5))","q(f(a(-c(i11,v),-i4),i3),i2)","q(f(a(-c(i12,v),-i10),i3),u-(i2))","q(f(a(-c(i15,v),-i3),i2),u-(f(i5,i6)))","q(f(a(-c(i4,v),-i7),i2),i2)","q(f(a(-c(i5,v),-i7),i7),u-(i2))","q(f(a(-c(i5,v),-i9),i8),u-(f(i5,i8)))","q(f(a(-c(i6,v),-i9),i10),i3)","q(f(a(-c(i7,v),-i1),i2),u-(i4))","q(f(a(-c(i7,v),-i5),i11),f(i1,i4))","q(f(a(-c(i8,v),-i5),i6),u-(f(i2,i3)))","q(f(a(-c(i9,v),-i6),i4),i6)","q(f(a(-i13,-v),i2),u-(i7))","q(f(a(-i5,-v),i3),i6)","q(g(a(+c(i10,v),+i1)),u-(i2))","q(g(a(+c(i10,v),+i2)),u-(i4))","q(g(a(+c(i10,v),-i5)),i5)","q(g(a(+c(i10,v),-i5)),u-(i5))","q(g(a(+c(i11,v),-i11)),u-(i7))","q(g(a(+c(i11,v),-i12)),i8)","q(g(a(+c(i11,v),-i2)),u-(i4))","q(g(a(+c(i11,v),-i7)),u-(i7))","q(g(a(+c(i12,v),+i8)),u-(i8))","q(g(a(+c(i12,v),-i10)),i4)","q(g(a(+c(i12,v),-i10)),u-(i4))","q(g(a(+c(i12,v),-i21)),u-(i9))","q(g(a(+c(i12,v),-i6)),i3)","q(g(a(+c(i13,v),+i15)),u-(i5))","q(g(a(+c(i13,v),-i7)),i7)","q(g(a(+c(i14,v),+i12)),i4)","q(g(a(+c(i14,v),+i16)),u-(i4))","q(g(a(+c(i15,v),-i6)),u-(i9))","q(g(a(+c(i16,v),+i22)),i8)","q(g(a(+c(i16,v),-i15)),i6)","q(g(a(+c(i18,v),-i15)),i6)","q(g(a(+c(i2,v),+i11)),u-(i8))","q(g(a(+c(i2,v),+i4)),u-(i2))","q(g(a(+c(i2,v),-i10)),i2)","q(g(a(+c(i2,v),-i17)),i8)","q(g(a(+c(i2,v),-i2)),i4)","q(g(a(+c(i2,v),-i9)),i6)","q(g(a(+c(i20,v),+i5)),i5)","q(g(a(+c(i3,v),+i1)),i3)","q(g(a(+c(i3,v),+i12)),u-(i3))","q(g(a(+c(i3,v),+i15)),u-(i9))","q(g(a(+c(i3,v),+i3)),u-(i3))","q(g(a(+c(i3,v),+i4)),i5)","q(g(a(+c(i3,v),+i6)),u-(i3))","q(g(a(+c(i3,v),+i9)),i3)","q(g(a(+c(i3,v),-i3)),i9)","q(g(a(+c(i3,v),-i9)),i3)","q(g(a(+c(i3,v),-i9)),u-(i3))","q(g(a(+c(i3,v),-i9)),u-(i9))","q(g(a(+c(i4,v),+i12)),i4)","q(g(a(+c(i4,v),+i12)),u-(i6))","q(g(a(+c(i4,v),+i2)),i4)","q(g(a(+c(i4,v),+i8)),i8)","q(g(a(+c(i4,v),-i18)),u-(i2))","q(g(a(+c(i4,v),-i4)),u-(i4))","q(g(a(+c(i4,v),-i8)),u-(i2))","q(g(a(+c(i5,v),+i20)),i5)","q(g(a(+c(i5,v),+i3)),u-(i5))","q(g(a(+c(i5,v),+i5)),i5)","q(g(a(+c(i5,v),+i5)),u-(i5))","q(g(a(+c(i5,v),-i7)),u-(i5))","q(g(a(+c(i6,v),+i10)),i2)","q(g(a(+c(i6,v),+i10)),i4)","q(g(a(+c(i6,v),+i18)),i3)","q(g(a(+c(i6,v),+i2)),u-(i2))","q(g(a(+c(i6,v),+i8)),u-(i2))","q(g(a(+c(i6,v),+i9)),u-(i3))","q(g(a(+c(i6,v),-i15)),i6)","q(g(a(+c(i6,v),-i3)),i3)","q(g(a(+c(i6,v),-i3)),u-(i3))","q(g(a(+c(i6,v),-i3)),u-(i6))","q(g(a(+c(i6,v),-i4)),u-(i2))","q(g(a(+c(i6,v),-i8)),i4)","q(g(a(+c(i7,v),+i1)),i7)","q(g(a(+c(i7,v),+i4)),i7)","q(g(a(+c(i7,v),+i7)),i7)","q(g(a(+c(i7,v),-i1)),u-(i5))","q(g(a(+c(i7,v),-i14)),i7)","q(g(a(+c(i7,v),-i14)),u-(i7))","q(g(a(+c(i7,v),-i5)),u-(i5))","q(g(a(+c(i7,v),-i7)),i7)","q(g(a(+c(i7,v),-i7)),u-(i7))","q(g(a(+c(i8,v),+i14)),i8)","q(g(a(+c(i8,v),+i6)),u-(i9))","q(g(a(+c(i8,v),+i8)),u-(i2))","q(g(a(+c(i8,v),+i8)),u-(i4))","q(g(a(+c(i8,v),+i8)),u-(i8))","q(g(a(+c(i8,v),-i14)),i2)","q(g(a(+c(i8,v),-i14)),u-(i8))","q(g(a(+c(i8,v),-i4)),i2)","q(g(a(+c(i8,v),-i6)),u-(i8))","q(g(a(+c(i8,v),-i8)),i6)","q(g(a(+c(i9,v),+i11)),i9)","q(g(a(+c(i9,v),-i6)),u-(i3))","q(g(a(+c(i9,v),-i9)),i9)","q(g(a(+c(i9,v),-i9)),u-(i3))","q(g(a(+i1,-c(i5,v))),i5)","q(g(a(+i1,-c(i5,v))),u-(i2))","q(g(a(+i10,+v)),i2)","q(g(a(+i10,-c(i16,v))),i4)","q(g(a(+i10,-c(i5,v))),u-(i5))","q(g(a(+i11,-c(i3,v))),u-(i6))","q(g(a(+i11,-c(i9,v))),i9)","q(g(a(+i12,-c(i10,v))),i6)","q(g(a(+i12,-c(i20,v))),i6)","q(g(a(+i12,-c(i9,v))),i3)","q(g(a(+i12,-c(i9,v))),u-(i9))","q(g(a(+i13,-c(i10,v))),u-(i5))","q(g(a(+i14,-c(i16,v))),u-(i4))","q(g(a(+i14,-c(i9,v))),u-(i6))","q(g(a(+i15,-c(i5,v))),i5)","q(g(a(+i15,-c(i5,v))),u-(i5))","q(g(a(+i15,-c(i6,v))),i9)","q(g(a(+i16,-c(i16,v))),i8)","q(g(a(+i16,-c(i8,v))),i8)","q(g(a(+i18,-c(i4,v))),u-(i2))","q(g(a(+i18,-c(i6,v))),u-(i9))","q(g(a(+i2,+v)),i2)","q(g(a(+i2,-c(i10,v))),u-(i2))","q(g(a(+i2,-c(i14,v))),i2)","q(g(a(+i2,-c(i20,v))),i8)","q(g(a(+i2,-c(i4,v))),u-(i4))","q(g(a(+i20,-c(i2,v))),u-(i4))","q(g(a(+i22,-c(i19,v))),i8)","q(g(a(+i24,-c(i3,v))),u-(i6))","q(g(a(+i3,-c(i5,v))),u-(i6))","q(g(a(+i3,-c(i9,v))),i3)","q(g(a(+i4,-c(i14,v))),i2)","q(g(a(+i4,-c(i2,v))),u-(i4))","q(g(a(+i4,-c(i4,v))),i4)","q(g(a(+i4,-c(i7,v))),i8)","q(g(a(+i4,-c(i8,v))),u-(i8))","q(g(a(+i5,-c(i15,v))),i5)","q(g(a(+i5,-c(i5,v))),i5)","q(g(a(+i5,-c(i5,v))),u-(i5))","q(g(a(+i5,-c(i7,v))),u-(i7))","q(g(a(+i6,-c(i2,v))),i2)","q(g(a(+i6,-c(i2,v))),u-(i2))","q(g(a(+i6,-c(i3,v))),u-(i3))","q(g(a(+i6,-c(i8,v))),i2)","q(g(a(+i6,-c(i9,v))),i3)","q(g(a(+i7,-c(i4,v))),u-(i7))","q(g(a(+i7,-c(i5,v))),i7)","q(g(a(+i7,-c(i7,v))),i7)","q(g(a(+i7,-c(i7,v))),u-(i7))","q(g(a(+i8,-c(i2,v))),i4)","q(g(a(+i8,-c(i2,v))),u-(i6))","q(g(a(+i8,-c(i8,v))),i2)","q(g(a(+i9,-c(i12,v))),u-(i9))","q(g(a(+i9,-v)),u-(i3))","q(g(a(+v,-i3)),i9)","q(g(a(+v,-i5)),i5)","q(g(a(-c(i10,v),-i10)),u-(i4))","q(g(a(-c(i10,v),-i15)),i5)","q(g(a(-c(i10,v),-i16)),i4)","q(g(a(-c(i10,v),-i23)),i5)","q(g(a(-c(i11,v),-i12)),i7)","q(g(a(-c(i11,v),-i13)),i9)","q(g(a(-c(i12,v),-i13)),u-(i6))","q(g(a(-c(i12,v),-i16)),i8)","q(g(a(-c(i12,v),-i8)),u-(i8))","q(g(a(-c(i12,v),-i9)),i3)","q(g(a(-c(i14,v),-i22)),i6)","q(g(a(-c(i14,v),-i7)),u-(i7))","q(g(a(-c(i15,v),-i18)),i9)","q(g(a(-c(i15,v),-i5)),i5)","q(g(a(-c(i15,v),-i9)),i9)","q(g(a(-c(i16,v),-i10)),u-(i2))","q(g(a(-c(i18,v),-i12)),u-(i4))","q(g(a(-c(i18,v),-i21)),u-(i3))","q(g(a(-c(i2,v),-i10)),u-(i2))","q(g(a(-c(i2,v),-i16)),u-(i8))","q(g(a(-c(i2,v),-i4)),i6)","q(g(a(-c(i2,v),-i4)),u-(i2))","q(g(a(-c(i20,v),-i20)),u-(i8))","q(g(a(-c(i3,v),-i19)),i9)","q(g(a(-c(i3,v),-i3)),i3)","q(g(a(-c(i3,v),-i6)),i3)","q(g(a(-c(i4,v),-i1)),u-(i8))","q(g(a(-c(i4,v),-i16)),u-(i4))","q(g(a(-c(i4,v),-i2)),u-(i2))","q(g(a(-c(i4,v),-i2)),u-(i4))","q(g(a(-c(i4,v),-i6)),i2)","q(g(a(-c(i5,v),-i10)),i5)","q(g(a(-c(i5,v),-i20)),i5)","q(g(a(-c(i5,v),-i5)),i5)","q(g(a(-c(i6,v),-i12)),u-(i6))","q(g(a(-c(i6,v),-i2)),i3)","q(g(a(-c(i6,v),-i2)),i6)","q(g(a(-c(i6,v),-i3)),i3)","q(g(a(-c(i6,v),-i3)),u-(i3))","q(g(a(-c(i6,v),-i6)),i6)","q(g(a(-c(i7,v),-i14)),u-(i7))","q(g(a(-c(i7,v),-i5)),i5)","q(g(a(-c(i7,v),-i7)),i7)","q(g(a(-c(i7,v),-i7)),u-(i7))","q(g(a(-c(i8,v),-i16)),u-(i2))","q(g(a(-c(i8,v),-i6)),i6)","q(g(a(-c(i8,v),-i8)),i8)","q(g(a(-c(i8,v),-i8)),u-(i4))","q(g(a(-c(i8,v),-i8)),u-(i8))","q(g(a(-c(i9,v),-i12)),i3)","q(g(a(-c(i9,v),-i20)),u-(i6))","q(g(a(-c(i9,v),-i21)),u-(i9))","q(g(a(-c(i9,v),-i24)),u-(i9))","q(g(a(-c(i9,v),-i3)),u-(i3))","q(g(a(-c(i9,v),-i6)),i9)","q(g(a(-c(i9,v),-i9)),u-(i3))","q(g(a(-c(i9,v),-i9)),u-(i9))","q(g(a(-i7,-v)),u-(i5))","q(u-(c(e11,v)),f(i5,i6))","q(u-(c(e12,v)),i8)","q(u-(c(e12,v)),u-(f(i8,i9)))","q(u-(c(e13,v)),f(i2,i5))","q(u-(c(e14,v)),i7)","q(u-(c(e14,v)),u-(f(i22,i5)))","q(u-(c(e14,v)),u-(i4))","q(u-(c(e15,v)),u-(f(i36,i5)))","q(u-(c(e15,v)),u-(i7))","q(u-(c(e16,v)),f(i8,i9))","q(u-(c(e18,v)),u-(f(i15,i4)))","q(u-(c(e18,v)),u-(i9))","q(u-(c(e21,v)),i3)","q(u-(c(e21,v)),u-(e22))","q(u-(c(e22,v)),i7)","q(u-(c(e23,v)),e22)","q(u-(c(e24,v)),u-(i8))","q(u-(c(e24,v)),u-(i9))","q(u-(c(e25,v)),f(i25,i2))","q(u-(c(e25,v)),f(i5,i6))","q(u-(c(e25,v)),i3)","q(u-(c(e26,v)),f(i39,i4))","q(u-(c(e26,v)),u-(i3))","q(u-(c(e3,v)),i6)","q(u-(c(e4,v)),i8)","q(u-(c(e5,v)),u-(f(i20,i7)))","q(u-(c(e6,v)),u-(e3))","q(u-(c(e7,v)),i5)","q(u-(c(e8,v)),e19)","q(u-(c(f(i1,i2),v)),u-(f(i16,i7)))","q(u-(c(f(i1,i2),v)),u-(f(i3,i4)))","q(u-(c(f(i1,i2),v)),u-(f(i6,i5)))","q(u-(c(f(i1,i4),v)),u-(f(i25,i4)))","q(u-(c(f(i1,i4),v)),u-(f(i4,i3)))","q(u-(c(f(i1,i6),v)),f(i5,i2))","q(u-(c(f(i1,i6),v)),u-(f(i1,i3)))","q(u-(c(f(i10,i3),v)),u-(f(i7,i9)))","q(u-(c(f(i11,i6),v)),u-(f(i8,i9)))","q(u-(c(f(i13,i4),v)),u-(f(i2,i3)))","q(u-(c(f(i14,i3),v)),u-(f(i7,i8)))","q(u-(c(f(i15,i2),v)),i5)","q(u-(c(f(i15,i8),v)),f(i5,i8))","q(u-(c(f(i15,i8),v)),u-(f(i2,i3)))","q(u-(c(f(i15,i8),v)),u-(f(i6,i7)))","q(u-(c(f(i16,i9),v)),u-(f(i1,i2)))","q(u-(c(f(i16,i9),v)),u-(i4))","q(u-(c(f(i18,i5),v)),u-(f(i27,i2)))","q(u-(c(f(i2,i3),v)),f(i24,i5))","q(u-(c(f(i2,i3),v)),u-(f(i9,i7)))","q(u-(c(f(i2,i5),v)),u-(f(i11,i4)))","q(u-(c(f(i2,i7),v)),u-(i6))","q(u-(c(f(i2,i9),v)),i2)","q(u-(c(f(i21,i2),v)),u-(i6))","q(u-(c(f(i22,i7),v)),i8)","q(u-(c(f(i23,i4),v)),u-(f(i3,i4)))","q(u-(c(f(i23,i7),v)),u-(f(i4,i7)))","q(u-(c(f(i24,i5),v)),u-(e24))","q(u-(c(f(i27,i8),v)),e18)","q(u-(c(f(i29,i6),v)),f(i25,i3))","q(u-(c(f(i29,i6),v)),u-(f(i28,i3)))","q(u-(c(f(i3,i4),v)),f(i19,i8))","q(u-(c(f(i3,i4),v)),u-(f(i7,i6)))","q(u-(c(f(i3,i5),v)),f(i6,i7))","q(u-(c(f(i3,i7),v)),f(i3,i8))","q(u-(c(f(i3,i7),v)),u-(f(i3,i8)))","q(u-(c(f(i33,i4),v)),u-(f(i17,i4)))","q(u-(c(f(i33,i5),v)),e12)","q(u-(c(f(i33,i5),v)),u-(e28))","q(u-(c(f(i33,i8),v)),u-(e25))","q(u-(c(f(i35,i2),v)),u-(f(i5,i7)))","q(u-(c(f(i35,i2),v)),u-(f(i7,i9)))","q(u-(c(f(i35,i4),v)),u-(i7))","q(u-(c(f(i35,i6),v)),u-(f(i31,i6)))","q(u-(c(f(i37,i3),v)),f(i34,i3))","q(u-(c(f(i37,i6),v)),f(i1,i2))","q(u-(c(f(i38,i3),v)),u-(f(i38,i5)))","q(u-(c(f(i38,i5),v)),u-(f(i26,i5)))","q(u-(c(f(i4,i3),v)),u-(f(i6,i7)))","q(u-(c(f(i4,i5),v)),f(i22,i9))","q(u-(c(f(i4,i7),v)),f(i32,i9))","q(u-(c(f(i4,i7),v)),u-(f(i16,i5)))","q(u-(c(f(i4,i9),v)),u-(f(i8,i3)))","q(u-(c(f(i5,i6),v)),u-(f(i13,i2)))","q(u-(c(f(i5,i6),v)),u-(f(i17,i6)))","q(u-(c(f(i6,i7),v)),u-(f(i3,i7)))","q(u-(c(f(i6,i7),v)),u-(i2))","q(u-(c(f(i6,i7),v)),u-(i5))","q(u-(c(f(i6,i7),v)),u-(i6))","q(u-(c(f(i7,i6),v)),u-(f(i4,i9)))","q(u-(c(f(i7,i6),v)),u-(f(i8,i9)))","q(u-(c(f(i7,i8),v)),i7)","q(u-(c(f(i7,i8),v)),u-(e28))","q(u-(c(f(i7,i8),v)),u-(f(i28,i5)))","q(u-(c(f(i7,i9),v)),f(i38,i9))","q(u-(c(f(i8,i9),v)),f(i2,i3))","q(u-(c(f(i8,i9),v)),f(i20,i3))","q(u-(c(f(i8,i9),v)),f(i31,i9))","q(u-(c(f(i8,i9),v)),u-(f(i14,i9)))","q(u-(c(i10,v)),f(i5,i4))","q(u-(c(i11,v)),i7)","q(u-(c(i11,v)),u-(i9))","q(u-(c(i13,v)),f(i3,i2))","q(u-(c(i14,v)),u-(f(i2,i3)))","q(u-(c(i15,v)),u-(f(i3,i4)))","q(u-(c(i18,v)),e28)","q(u-(c(i18,v)),u-(e12))","q(u-(c(i18,v)),u-(e5))","q(u-(c(i19,v)),i6)","q(u-(c(i2,v)),u-(f(i2,i7)))","q(u-(c(i2,v)),u-(f(i5,i2)))","q(u-(c(i20,v)),u-(f(i4,i9)))","q(u-(c(i21,v)),e15)","q(u-(c(i21,v)),i9)","q(u-(c(i21,v)),u-(e14))","q(u-(c(i22,v)),i4)","q(u-(c(i22,v)),u-(f(i10,i3)))","q(u-(c(i23,v)),i6)","q(u-(c(i24,v)),i4)","q(u-(c(i24,v)),i8)","q(u-(c(i25,v)),i6)","q(u-(c(i25,v)),u-(f(i15,i4)))","q(u-(c(i26,v)),i4)","q(u-(c(i26,v)),u-(i5))","q(u-(c(i28,v)),f(i21,i8))","q(u-(c(i28,v)),u-(f(i36,i7)))","q(u-(c(i29,v)),u-(i7))","q(u-(c(i31,v)),u-(i6))","q(u-(c(i34,v)),u-(i7))","q(u-(c(i35,v)),u-(f(i7,i9)))","q(u-(c(i35,v)),u-(i8))","q(u-(c(i37,v)),u-(i9))","q(u-(c(i38,v)),u-(i5))","q(u-(c(i39,v)),f(i21,i2))","q(u-(c(i42,v)),u-(f(i6,i7)))","q(u-(c(i45,v)),f(i39,i2))","q(u-(c(i46,v)),u-(i9))","q(u-(c(i47,v)),u-(i8))","q(u-(c(i48,v)),i5)","q(u-(c(i6,v)),f(i6,i7))","q(u-(c(i7,v)),i4)","q(u-(c(i7,v)),u-(i6))","q(u-(c(i9,v)),u-(i6))","q(v,e6)","t(e1,i6)","t(e1,i9)","t(e1,u-(i11))","t(e1,u-(i16))","t(e11,e7)","t(e11,u-(f(i6,i7)))","t(e12,e7)","t(e12,u-(f(i8,i9)))","t(e13,i8)","t(e13,u-(f(i4,i5)))","t(e13,u-(i6))","t(e15,u-(i9))","t(e17,u-(e9))","t(e18,i8)","t(e19,u-(e9))","t(e2,u-(e7))","t(e2,u-(f(i13,i6)))","t(e2,u-(i7))","t(e21,u-(e7))","t(e24,u-(f(i8,i9)))","t(e27,u-(e4))","t(e3,i14)","t(e3,i5)","t(e3,u-(i17))","t(e3,u-(i6))","t(e4,u-(f(i11,i6)))","t(e4,u-(f(i8,i5)))","t(e5,i3)","t(e5,u-(e6))","t(e5,u-(e8))","t(e5,u-(i8))","t(e6,i3)","t(e6,u-(f(i23,i6)))","t(e6,u-(f(i25,i8)))","t(e7,u-(i17))","t(e7,u-(i25))","t(e8,u-(f(i23,i6)))","t(e8,u-(i8))","t(e9,f(i32,i3))","t(e9,i19)","t(e9,i7)","t(e9,u-(e27))","t(e9,u-(e3))","t(f(i1,i2),f(i26,i5))","t(f(i1,i2),u-(i2))","t(f(i1,i3),u-(f(i9,i2)))","t(f(i1,i4),u-(f(i7,i3)))","t(f(i1,i4),u-(i29))","t(f(i1,i6),f(i3,i4))","t(f(i1,i7),i7)","t(f(i1,i8),f(i3,i2))","t(f(i10,i3),u-(f(i7,i8)))","t(f(i11,i2),f(i5,i6))","t(f(i11,i6),f(i9,i5))","t(f(i13,i2),u-(f(i1,i6)))","t(f(i13,i4),u-(f(i1,i4)))","t(f(i15,i4),u-(f(i6,i7)))","t(f(i17,i2),f(i2,i3))","t(f(i17,i4),u-(e4))","t(f(i17,i4),u-(e8))","t(f(i17,i8),u-(f(i8,i9)))","t(f(i18,i5),u-(f(i3,i8)))","t(f(i19,i8),f(i2,i3))","t(f(i19,i8),u-(f(i4,i9)))","t(f(i2,i3),f(i8,i7))","t(f(i2,i5),u-(f(i14,i9)))","t(f(i2,i5),u-(f(i7,i3)))","t(f(i2,i7),i12)","t(f(i2,i9),u-(f(i17,i6)))","t(f(i2,i9),u-(f(i23,i2)))","t(f(i2,i9),u-(i15))","t(f(i21,i2),u-(i8))","t(f(i21,i8),u-(f(i8,i9)))","t(f(i25,i6),u-(f(i6,i7)))","t(f(i26,i3),f(i9,i4))","t(f(i26,i9),u-(f(i9,i2)))","t(f(i29,i6),u-(f(i3,i4)))","t(f(i29,i7),u-(i7))","t(f(i3,i2),u-(f(i1,i8)))","t(f(i3,i4),i6)","t(f(i3,i4),u-(f(i9,i4)))","t(f(i3,i5),u-(e12))","t(f(i3,i5),u-(f(i1,i6)))","t(f(i3,i8),u-(i28))","t(f(i31,i9),u-(e6))","t(f(i33,i2),u-(f(i2,i7)))","t(f(i4,i5),u-(f(i1,i2)))","t(f(i4,i5),u-(i10))","t(f(i4,i7),u-(e17))","t(f(i4,i7),u-(i7))","t(f(i4,i9),f(i7,i4))","t(f(i4,i9),u-(f(i13,i4)))","t(f(i4,i9),u-(i12))","t(f(i5,i2),u-(i14))","t(f(i5,i3),i15)","t(f(i5,i6),i15)","t(f(i5,i6),i21)","t(f(i5,i6),u-(e1))","t(f(i5,i6),u-(f(i18,i7)))","t(f(i5,i6),u-(f(i9,i8)))","t(f(i6,i7),f(i9,i4))","t(f(i6,i7),i2)","t(f(i6,i7),u-(f(i5,i6)))","t(f(i6,i7),u-(i3))","t(f(i7,i5),u-(f(i4,i5)))","t(f(i7,i5),u-(i4))","t(f(i7,i8),u-(f(i14,i3)))","t(f(i7,i8),u-(i16))","t(f(i7,i8),u-(i4))","t(f(i7,i9),f(i8,i7))","t(f(i9,i2),u-(f(i19,i6)))","t(f(i9,i4),u-(f(i24,i5)))","t(f(i9,i4),u-(f(i26,i3)))","t(f(i9,i8),i16)","t(f(i9,i8),u-(f(i6,i7)))","t(f(i9,i8),u-(i4))","t(i1,i4)","t(i1,u-(i2))","t(i10,i4)","t(i10,u-(i3))","t(i10,u-(i6))","t(i12,i3)","t(i12,u-(e8))","t(i12,u-(f(i4,i7)))","t(i12,u-(f(i5,i8)))","t(i12,u-(f(i9,i8)))","t(i16,u-(i3))","t(i17,u-(i4))","t(i19,u-(e1))","t(i2,u-(f(i1,i6)))","t(i2,u-(f(i11,i5)))","t(i2,u-(f(i19,i3)))","t(i2,u-(f(i35,i6)))","t(i2,u-(i13))","t(i2,u-(i19))","t(i2,u-(i2))","t(i2,u-(i23))","t(i2,u-(i33))","t(i2,u-(i49))","t(i20,u-(f(i8,i5)))","t(i27,u-(i3))","t(i29,u-(e4))","t(i3,i3)","t(i3,i4)","t(i3,u-(e4))","t(i3,u-(f(i3,i2)))","t(i3,u-(f(i3,i5)))","t(i3,u-(f(i37,i6)))","t(i3,u-(f(i9,i4)))","t(i3,u-(i9))","t(i4,i9)","t(i4,u-(e19))","t(i4,u-(e5))","t(i4,u-(f(i19,i2)))","t(i4,u-(i11))","t(i4,u-(i7))","t(i4,u-(i8))","t(i4,u-(i9))","t(i40,u-(f(i9,i8)))","t(i5,u-(e2))","t(i5,u-(e5))","t(i5,u-(i2))","t(i6,u-(e1))","t(i6,u-(f(i19,i6)))","t(i6,u-(i2))","t(i7,u-(e14))","t(i7,u-(e6))","t(i8,u-(e1))","t(i8,u-(e11))","t(i8,u-(e18))","t(i8,u-(e6))","t(i8,u-(e7))","t(i8,u-(f(i27,i4)))","t(i9,u-(e8))","t(i9,u-(f(i2,i3)))","t(i9,u-(f(i5,i9)))","t(u-(e1),u-(e11))","t(u-(e1),u-(i27))","t(u-(e11),u-(f(i5,i8)))","t(u-(e11),u-(i9))","t(u-(e13),u-(e9))","t(u-(e16),u-(e4))","t(u-(e16),u-(i7))","t(u-(e2),u-(f(i35,i8)))","t(u-(e2),u-(i18))","t(u-(e2),u-(i3))","t(u-(e2),u-(i8))","t(u-(e22),u-(f(i1,i2)))","t(u-(e27),u-(f(i8,i9)))","t(u-(e27),u-(i9))","t(u-(e3),u-(f(i37,i6)))","t(u-(e4),u-(f(i7,i2)))","t(u-(e4),u-(i39))","t(u-(e4),u-(i7))","t(u-(e5),u-(f(i20,i3)))","t(u-(e5),u-(i5))","t(u-(e6),u-(i4))","t(u-(e7),u-(f(i25,i2)))","t(u-(e7),u-(f(i4,i5)))","t(u-(e8),u-(f(i29,i8)))","t(u-(e9),u-(i15))","t(u-(e9),u-(i17))","t(u-(e9),u-(i9))","t(u-(f(i1,i2)),u-(f(i27,i4)))","t(u-(f(i1,i2)),u-(f(i8,i5)))","t(u-(f(i1,i4)),u-(f(i2,i5)))","t(u-(f(i1,i5)),u-(f(i8,i3)))","t(u-(f(i1,i5)),u-(f(i9,i2)))","t(u-(f(i1,i6)),u-(i6))","t(u-(f(i11,i3)),u-(f(i4,i3)))","t(u-(f(i11,i8)),u-(f(i4,i7)))","t(u-(f(i12,i5)),u-(f(i8,i9)))","t(u-(f(i13,i6)),u-(f(i6,i7)))","t(u-(f(i13,i8)),u-(i8))","t(u-(f(i15,i2)),u-(f(i2,i5)))","t(u-(f(i16,i5)),u-(f(i5,i6)))","t(u-(f(i19,i3)),u-(f(i2,i9)))","t(u-(f(i19,i3)),u-(f(i9,i8)))","t(u-(f(i19,i6)),u-(f(i3,i4)))","t(u-(f(i2,i5)),u-(i22))","t(u-(f(i2,i7)),u-(f(i7,i9)))","t(u-(f(i20,i3)),u-(f(i7,i8)))","t(u-(f(i21,i2)),u-(f(i5,i6)))","t(u-(f(i21,i2)),u-(f(i6,i7)))","t(u-(f(i28,i3)),u-(i9))","t(u-(f(i28,i5)),u-(f(i5,i6)))","t(u-(f(i28,i9)),u-(f(i7,i8)))","t(u-(f(i29,i6)),u-(i3))","t(u-(f(i3,i4)),u-(f(i31,i6)))","t(u-(f(i3,i4)),u-(i15))","t(u-(f(i32,i9)),u-(f(i7,i8)))","t(u-(f(i33,i4)),u-(f(i4,i9)))","t(u-(f(i4,i9)),u-(f(i6,i5)))","t(u-(f(i4,i9)),u-(f(i9,i8)))","t(u-(f(i5,i3)),u-(i6))","t(u-(f(i5,i4)),u-(i3))","t(u-(f(i5,i4)),u-(i5))","t(u-(f(i5,i6)),u-(f(i8,i9)))","t(u-(f(i5,i6)),u-(i16))","t(u-(f(i5,i9)),u-(f(i6,i5)))","t(u-(f(i6,i5)),u-(f(i7,i8)))","t(u-(f(i6,i7)),u-(i28))","t(u-(f(i7,i8)),u-(i6))","t(u-(f(i7,i9)),u-(i9))","t(u-(f(i8,i9)),u-(i2))","t(u-(f(i8,i9)),u-(i6))","t(u-(f(i9,i4)),u-(i20))","t(u-(f(i9,i8)),u-(i8))","t(u-(i11),u-(i3))","t(u-(i13),u-(i4))","t(u-(i13),u-(i5))","t(u-(i14),u-(i3))","t(u-(i14),u-(i4))","t(u-(i14),u-(i7))","t(u-(i15),u-(i2))","t(u-(i17),u-(i2))","t(u-(i2),u-(i20))","t(u-(i2),u-(i5))","t(u-(i3),u-(i8))","t(u-(i4),u-(i9))","u-(g(a(+c(i11,v),-i13)))","u-(g(a(+c(i13,v),+i17)))","u-(g(a(+c(i17,v),+i19)))","u-(g(a(+c(i17,v),-i23)))","u-(g(a(+c(i7,v),-i1)))","u-(g(a(+c(i7,v),-i7)))","u-(g(a(+i1,+v)))","u-(g(a(+i1,-c(i15,v))))","u-(g(a(+i1,-c(i7,v))))","u-(g(a(+i11,-c(i3,v))))","u-(g(a(+i13,-c(i19,v))))","u-(g(a(+i2,+v)))","u-(g(a(+i4,+v)))","u-(g(a(+i5,-v)))","u-(g(a(+v,-i18)))","u-(g(a(-c(i2,v),-i17)))","u-(g(a(-c(i2,v),-i7)))","u-(g(a(-c(i5,v),-i6)))","u-(g(a(-c(i6,v),-i19)))","u-(g(a(-i11,-v)))"]};
/* MathLAB 122301 generator: full approved structural parameter domains,
 * exact integer/rational arithmetic, request-local constrained search.
 * No prepared exam questions, no real study data. */
function make122301Generator(engine,linear,resolveSourceHistory){
"use strict";
const ID='122301',VERSION=1,SET='122301-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
const metadata=freeze({materialId:ID,materialName:'四則計算（総合）',questionType:'linear',idCount:10,generationVersion:VERSION,problemSetId:SET,learningStageEnd:0,learningClearRate:.8,maxInputNodes:64,judgmentSourceMaterials:['122101','122102','122103','122201','122202','122203'],prerequisiteMaterials:['122101','122102','122103','122201','122202','122203'],prerequisiteStages:{'122101':[1,2],'122102':[1,2],'122103':[1],'122201':[1],'122202':[1],'122203':[1,2]},allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right','.','*','÷'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:45},late:{questionCount:8,rowTimeSeconds:45}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}});
const IDS=[[14,14,14,14,12,12,6,6,4,4],[8,10,10,8,12,12,11,11,9,9],[4,6,6,4,10,10,15,15,14,16],[2,3,3,2,5,5,18,18,20,24],[0,0,0,0,0,0,20,20,25,35]],T=[[50,50,0,0],[40,60,0,0],[30,50,20,0],[20,40,20,20],[10,30,30,30]],D=[100,100,100,80,60],A=[50,50,40,40,30],NEGS=[60,70,80,90,90],CAPS=[9,9,12,15,20],OUT=[5,9,9,9,9],STRUCT=[[3,2,2],[3,2,2],[4,2,3],[5,3,3],[5,3,3]];
const SOURCE0=[[0,1,2,3,4,5,6,7,8],[8,9,10,11,12],[1,2,3,4,5,6,7,8,9,10,11,12],[1,2,3,4,5,6,7,8,9,10,11,12],[2,4,5,6,7,8,9,10,11,12]];
const SOURCE1=[[0,1,2,3,4,5,6,7,8],[8,9,10,11,12],[0,1,2,3,4,5,6,7,8,9,10,11,12],[1,2,3,4,5,6,7,8,9,10,11,12],[2,3,4,5,6,7,8,9,10,11,12]];
const FORMS=['MNMN','MNNM','NMMN','NMNM'];
const rngInt=(r,l,h)=>l+Math.floor(r()*(h-l+1)),pick=(r,a)=>a[rngInt(r,0,a.length-1)],sign=r=>r()<.5?-1:1,signed=(r,h,l=1)=>sign(r)*rngInt(r,l,h);
function shuffle(r,a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rngInt(r,0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const rep=(a,n)=>a.flatMap((v,i)=>Array(n[i]).fill(v)),gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a},lcm=(a,b)=>a/gcd(a,b)*b;
function rat(n,d=1){if(d<0){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]}
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),neg=a=>[-a[0],a[1]],inv=a=>rat(a[1],a[0]),zero=a=>a[0]===0,eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],cat=(a,b)=>zero(a)?zero(b)?'Z':'N':zero(b)?'M':'B';
const abs=a=>Math.abs(a),letter=(r,s)=>pick(r,s===1?['x']:s===2?['x','a']:['x','a','y','b']);
const integer=n=>({kind:'integer',digits:String(abs(n))}),vr=name=>({kind:'variable',name}),unary=child=>({kind:'unary',op:'-',child}),group=child=>({kind:'group',child}),frac=(numerator,denominator)=>({kind:'fraction',numerator,denominator}),bin=(op,left,right,style)=>({kind:'binary',op,left,right,...(op==='*'?{multiplicationStyle:style||'explicit'}:{})});
function scalarAst(q){let [n,d]=q.value;const v=q.fmt==='decimal'?{kind:'decimal',whole:String(Math.floor(abs(q.raw)/10)),fractional:String(abs(q.raw)%10)}:d===1?integer(n):frac(integer(n),integer(d));return n<0?group(unary(v)):v}
function magAst(t,v){const [n,d]=t.value;let a=t.fmt==='decimal'?{kind:'decimal',whole:String(Math.floor(abs(t.raw)/10)),fractional:String(abs(t.raw)%10)}:d===1?integer(n):frac(integer(n),integer(d));
 if(t.kind==='M')a=d===1&&abs(n)===1?vr(v):bin('*',a,vr(v),'implicit');return n<0?group(unary(a)):a}
function chain(terms){let e=terms[0][1];if(terms[0][0]<0)e=unary(e);for(const[s,n]of terms.slice(1))e=bin(s<0?'-':'+',e,n);return e}
function factor(t){let f=[t.out,1];if(t.den)f=mul(f,[1,t.den]);if(t.scalar)f=mul(f,t.op==='/'?inv(t.scalar.value):t.scalar.value);return f}
function valueOf(terms){let a=[0,1],b=[0,1];for(const t of terms){let f=factor(t);for(const x of t.atoms){let v=mul(f,x.value);if(x.kind==='M')a=add(a,v);else b=add(b,v)}}return[a,b]}
function astOf(terms,v,id){return chain(terms.map(t=>{
 let outer=t.out,body;
 if(t.atoms.length===1){
  const a=t.atoms[0];
  if(id===2&&!t.group&&!t.scalar){outer*=Math.sign(a.value[0]);body=magAst({...a,value:[abs(a.value[0]),a.value[1]],raw:a.raw===undefined?undefined:abs(a.raw)},v)}
  else body=magAst(a,v);
 }else{
  // Source grouped expressions use signed effective terms: first negative
  // unary sign, subsequent negative subtraction, no extra sign parentheses.
  body=chain(t.atoms.map(a=>[Math.sign(a.value[0]),magAst({...a,value:[abs(a.value[0]),a.value[1]],raw:a.raw===undefined?undefined:abs(a.raw)},v)]))
 }
 if(t.group)body=group(body);
 if(t.den)body=frac(body,integer(t.den));
 if(t.scalar){const a=scalarAst(t.scalar);body=t.side==='L'&&t.op==='*'?bin('*',a,body,t.group?'implicit':'explicit'):bin(t.op,body,a,'explicit')}
 return[outer,body]
 }))}
function identity(expression){
 // Injective compact grammar, independent of display letters and whitespace.
 // Terminals: v, i<digits>, e<tenths>; constructors a/g/u/f/c/m/q/t with
 // parentheses and comma-separated self-delimiting children. No hash or
 // truncated numerical key; membership is exact.
 function scalar(x){
  if(x?.kind==='group')return scalar(x.child);
  if(x?.kind==='unary'&&x.op==='-'){const a=scalar(x.child);return a===null?null:'u-('+a+')'}
  if(x?.kind==='integer')return'i'+Number(x.digits);
  if(x?.kind==='decimal')return'e'+(Number(x.whole)*10+Number(x.fractional));
  if(x?.kind==='fraction'){const a=scalar(x.numerator),b=scalar(x.denominator);return a!==null&&b!==null?'f('+a+','+b+')':null}
  return null
 }
 function mono(x){
  if(x?.kind==='group')return mono(x.child);
  if(x?.kind==='unary'&&x.op==='-'){const a=mono(x.child);return a===null?null:'u-('+a+')'}
  if(x?.kind==='variable')return'i1';
  if(x?.kind==='binary'&&x.op==='*'&&x.multiplicationStyle==='implicit'&&x.right?.kind==='variable')return scalar(x.left);
  return null
 }
 function n(x,inside=false){
  if(x.kind==='variable')return'v';
  if(x.kind==='integer')return'i'+Number(x.digits);
  if(x.kind==='decimal')return'e'+(Number(x.whole)*10+Number(x.fractional));
  if(x.kind==='group'){const c=n(x.child,true);return c.startsWith('a(')?'g('+c+')':c}
  if(x.kind==='unary')return'u'+x.op+'('+n(x.child,inside)+')';
  if(x.kind==='fraction')return'f('+n(x.numerator,true)+','+n(x.denominator)+')';
  if(x.kind==='binary'&&['+','-'].includes(x.op)){
   let a=[];
   function walk(t,s=1){
    if(t.kind==='binary'&&['+','-'].includes(t.op)){walk(t.left,s);walk(t.right,s*(t.op==='-'?-1:1))}
    else{
     let z=n(t,inside);
     if(inside&&z.startsWith('u-(')){z=z.slice(3,-1);s=-s}
     a.push((s<0?'-':'+')+z)
    }
   }
   walk(x);return'a('+a.sort().join(',')+')'
  }
  if(x.kind==='binary'&&x.op==='*'){
   const a=n(x.left,inside),b=n(x.right,inside);
   if(x.multiplicationStyle==='implicit'&&b==='v')return'c('+a+',v)';
   const lm=mono(x.left),rm=mono(x.right),ls=scalar(x.left),rs=scalar(x.right);
   if(lm!==null&&rs!==null)return't('+[lm,rs].sort().join(',')+')';
   if(rm!==null&&ls!==null)return't('+[rm,ls].sort().join(',')+')';
   return'm('+[a,b].sort().join(',')+')';
  }
  if(x.kind==='binary'&&x.op==='/')return'q('+n(x.left,inside)+','+n(x.right,inside)+')';
  throw Error('invalid expression')
 }
 return n(expression)
}
function getQuestionIdentity(q){return identity(q.expression)}
function getQuestionLabel(q){return linear.label(q.expression)}
const plainAtom=(r,kind,cap)=>({kind,value:[signed(r,cap),1],fmt:'integer',cap,denCap:1});
function numberAtom(r,kind,i,ncap,dcap,fmt='fraction'){
 if(fmt==='integer')return plainAtom(r,kind,i);
 if(fmt==='decimal'){let raw=signed(r,ncap);if(raw%10===0)return null;return{kind,value:rat(raw,10),raw,fmt,cap:ncap,denCap:10}}
 let n=signed(r,ncap),d=rngInt(r,2,dcap);if(gcd(n,d)!==1)return null;return{kind,value:[n,d],fmt:'fraction',cap:ncap,denCap:dcap}
}
const atom=(x,out=1)=>({out,atoms:[x]});
function makeAtom(r,kind,i,fc,dc,fmt){for(let j=0;j<12;j++){let x=numberAtom(r,kind,i,fc,dc,fmt);if(x)return x}return null}
function single(r,k,cap,opts){return makeAtom(r,k,cap,opts?.[0]||cap,opts?.[1]||1,opts?.[2]||'integer')}
function selectLetter(r,s){return letter(r,s)}
function buildReview(r,i,s,stage,target,chosenSource){
 const si=s-1,max=STRUCT[stage-1],v=i===5?pick(r,['x','a','y','b']):selectLetter(r,s),terms=[];let src;
 if(i===0||i===1){
  const ids=(i===0?SOURCE0:SOURCE1)[si].filter(j=>(j<8?2:j<11?3:4)<=max[0]);if(!ids.length)return null;src=chosenSource===undefined?pick(r,ids):chosenSource;if(!ids.includes(src))return null;
  const shape=src<8?'MM':src===8?'MMM':src===9?'MNM':src===10?'NMN':src===11?'MMMM':pick(r,FORMS);
  const cap=[9,9,12,16,20][si],fmax=[9,9,12,15,18][si],dmax=[9,9,12,12,12][si];
  let fs=i===0?Array(shape.length).fill(false):Array.from({length:shape.length},()=>r()<.5);if(i===1&&!fs.some(Boolean))fs[rngInt(r,0,shape.length-1)]=true;
  
  if(i===1&&!fs.some((x,j)=>x&&shape.split('').filter(k=>k===shape[j]).length>=2))return null;
  for(let j=0;j<shape.length;j++){const a=single(r,shape[j],cap,fs[j]?[fmax,dmax,'fraction']:null);if(!a)return null;let o=j?sign(r):1;if(src<8){const sg=j===0?(src&2?-1:1):(src&1?-1:1);a.value[0]=abs(a.value[0])*sg;if(j)o=src>=4?-1:1;a.fixedSign=true}
   terms.push(atom(a,o))}
  if(i===0&&s===3&&terms.filter(t=>abs(t.atoms[0].value[0])>=10).length>1)return null;
 }else if(i===2){
  const ids=Array.from({length:13},(_,j)=>j).filter(j=>!(s<=2&&j>=11||s===3&&j===12||s===5&&j===10));
  src=chosenSource===undefined?pick(r,ids):chosenSource;if(!ids.includes(src))return null;let flags,outs;
  if(src<6){flags=src===2||src===3?[false,true]:[true,false];outs=src===0||src===2?[1,1]:src===1||src===3?[1,-1]:src===4?[-1,1]:[-1,-1]}
  else if(src<10){flags=[true,true];outs=[src>=8?-1:1,src%2?-1:1]}
  else{let ng=src===10?1:src===11?2:3;let nt=src===10?(s>=3&&r()<.5?3:2):src===11?(s>=4&&r()<.5?2:1):0;flags=shuffle(r,[...Array(ng).fill(true),...Array(nt).fill(false)]);outs=flags.map(()=>sign(r))}
  if(flags.length>max[0]||flags.filter(Boolean).length>max[1])return null;
  let count=0;
  for(let j=0;j<flags.length;j++){let n=flags[j]?((s>=3&&max[2]>=3&&r()<.3)?3:2):1;count+=n;let ks=flags[j]?pick(r,n===2?(s===1?['MN']:['MN','NM']):s===1?['MMN','MNM','MNN']:['MMN','MNM','NMM','MNN','NMN','NNM']):pick(r,['M','N']);let cap=[9,9,9,12,15][si],atoms=[...ks].map(k=>plainAtom(r,k,cap));if(!flags[j]&&src<6&&!(j===0&&src>=2&&src<=3)){atoms[0].value[0]=abs(atoms[0].value[0]);atoms[0].fixedSign=true}terms.push({out:outs[j],atoms,group:flags[j]})}
  if(count>[4,4,5,6,6][si])return null;
  const flat=terms.flatMap(t=>t.atoms);if(r()<.5){let n=rngInt(r,1,2);for(const x of shuffle(r,flat).slice(0,n)){let a=makeAtom(r,x.kind,9,9,6,'fraction');if(!a)return null;if(x.fixedSign){a.value[0]=abs(a.value[0])*Math.sign(x.value[0]);a.fixedSign=true}Object.assign(x,a)}}
 }else if(i===3){
  src=chosenSource===undefined?rngInt(r,0,8):chosenSource;const ct=src%3,ot=rngInt(r,0,2),div=src>=6;
  const S1=[[5,3,2],[4,6,0],[8,0,2],[5,3,2],[4,6,0],[8,0,2],[5,9,1],[2,13,0],[9,0,1]];if(s===1&&!S1[src][ot])return null;
  const matrix=[null,[[18,14,3],[10,28,2],[17,3,5]],[[16,11,3],[10,32,3],[14,7,4]],[[14,8,3],[10,36,4],[11,11,3]],[[11,7,2],[12,38,5],[7,15,3]]];if(s>1&&!matrix[si][ct][ot])return null;
  const ft=['integer','fraction','decimal'],caps=[9,9,19,29,39],dc=[9,14,19,24,29],c=makeAtom(r,'M',[9,19,29,39,49][si],ct===2?dc[si]:caps[si],9,ft[ct]),o=makeAtom(r,'N',div?9:[9,9,9,19,19][si],ot===2?dc[si]:caps[si],9,ft[ot]);
  if(!c||!o||abs(o.value[0])===o.value[1]||s>1&&abs(c.value[0])===c.value[1])return null;
  const raw=x=>x.fmt==='decimal'?abs(x.raw):abs(x.value[0]);
  if(!div&&raw(c)>=10&&raw(o)>=10)return null;
  if((ct===1||ot===1)&&((abs(c.value[0])>=10&&(div?o.value[1]:abs(o.value[0]))>=10)||(c.value[1]>=10&&(div?abs(o.value[0]):o.value[1])>=10)))return null;
  terms.push({out:1,atoms:[c],scalar:o,op:div?'/':'*',side:src>=3&&src<6?'L':'R'});
 }else if(i===4){
  src=chosenSource===undefined?rngInt(r,0,27):chosenSource;const g=Math.floor(src/4),ss=src%4,outer=[5,9,9,9,9][si],ac=[9,9,12,16,20][si],bc=[9,12,16,20,24][si];
  const a=plainAtom(r,'M',ac),b=plainAtom(r,'N',bc);a.value[0]=abs(a.value[0])*(ss>=2?-1:1);b.value[0]=abs(b.value[0])*(ss%2?-1:1);a.fixedSign=b.fixedSign=true;let k=g===6?-1:rngInt(r,2,outer)*([1,3,5].includes(g)?-1:1);let arr=r()<.5?[a,b]:[b,a];if(s===1&&r()<.5)arr=[a,b];
  terms.push(g===6?{out:-1,atoms:arr,group:true}:{out:1,atoms:arr,group:true,scalar:{value:[k,1],fmt:'integer'},op:g>=4?'/':'*',side:g<2?'L':'R'});
 }else {
  const ids=s===1?[0,1,2,3,4,5]:s===2?[6,7,8,9,10,11,12,13]:Array.from({length:14},(_,i)=>i);src=chosenSource===undefined?pick(r,ids):chosenSource;if(!ids.includes(src))return null;
  const cap=s<=2?9:s===3?12:15,dd=s<=3?9:12,oc=s<=3?9:12;
  function scaled(op,den,side,os){
   const small=[9,10,12,13].includes(src)&&r()<.6;
   const sampleAtomCap=small?Math.min(5,cap):cap,sampleScalarCap=small?Math.min(4,oc):oc;
   let a=plainAtom(r,'M',sampleAtomCap),b=plainAtom(r,'N',sampleAtomCap);a.cap=cap;b.cap=cap;if(s===1)a.value[0]=abs(a.value[0]),a.fixedSign=true;
   let ar=s>=3&&r()<.5?[b,a]:[a,b],q=s>=3&&r()<.25?makeAtom(r,'N',sampleScalarCap,9,9,'fraction'):plainAtom(r,'N',sampleScalarCap);if(q&&q.fmt==='integer')q.cap=oc;
   if(!q)return null;
   if(os){q.value[0]=abs(q.value[0])*os;q.fixedSign=true}if(q.value[0]===q.value[1])return null;
   let d=den?rngInt(r,2,dd):0;if(d&&gcd(gcd(a.value[0],b.value[0]),d)>1)return null;
   return {out:1,atoms:ar,den:d,group:!d,scalar:q,op,side}
  }
  if(src<6){let x=scaled(src>=4?'/':'*',true,src>=2&&src<=3?'L':'R',src%2?-1:1);if(!x)return null;terms.push(x)}
  else{
   let x=scaled(src===11||src===12?'/':'*',false,s<=2?'L':pick(r,['L','R']));if(!x)return null;terms.push(x);
   if(src===6||src===7||src===11||src===8){
    let ks=src===6?'M':src===7?'N':src===8?'MN':pick(r,['M','N']);for(const k of ks)terms.push(atom(plainAtom(r,k,cap),sign(r)));
   }else {let y=scaled(src===12||src===13?'/':'*',false,s<=2?'L':pick(r,['L','R']));if(!y)return null;y.out=src===9?1:src===10?-1:sign(r);terms.push(y)}
   if(s>=3&&src!==9&&src!==10&&r()<.5){const a=shuffle(r,terms);if(a[0].out===1){terms.splice(0,terms.length,...a)}}
  }
 }
 if(terms.length>max[0]||terms.filter(t=>t.group||t.den).length>max[1]||terms.some(t=>t.atoms.length>max[2]))return null;
 return {id:i,sourceStage:s,sourceId:String(src),letter:v,terms}
}
// Test candidate bounds pending independently confirmed viewport evidence.
const displayDenTuples={};
for(const i of [8,9])for(const n of [2]){
 const ds=[];const dfs=a=>{if(a.length===n){if((i===8?new Set(a).size===1:new Set(a).size>1)&&a.reduce((x,y)=>x*y,1)<=9&&a.reduce(lcm,1)<=36&&a.every(d=>Math.floor(9*d/a.reduce((x,y)=>x*y,1))>=1))ds.push(a);return}for(let d=2;d<=9;d++)dfs([...a,d])};dfs([]);displayDenTuples[i+':'+n]=ds;
}
function displayCandidate(row){
 const ts=row.terms,atoms=ts.flatMap(t=>t.atoms);
 if(row.id>=8){const p=ts.reduce((a,t)=>a*t.den,1),cap=9;
  if(p>9||ts.some(t=>t.atoms.some(a=>abs(a.value[0])*(p/t.den)>cap)))return false;
 }
 if(row.id===1||row.id===2){
  const digits=n=>String(abs(n)).length,d=n=>9.02*digits(n);
  let review=0,model=0,kinds=0;
  for(const k of ['M','N']){
   const a=atoms.filter(a=>a.kind===k);if(!a.length)continue;kinds++;
   const p=(row.id===2?atoms:a).reduce((x,y)=>x*y.value[1],1),
         least=a.reduce((l,x)=>lcm(l,x.value[1]),1),
         letter=k==='M'?10.44:0,hasFrac=a.some(x=>x.value[1]>1),
         convert=hasFrac&&a.length>1,gaps=22.2*(a.length-1);
   let raw=0,upper=0,scaled=0,total=0,canonicalNumerator=0;
   for(const x of a){
    const [n,den]=x.value,wide=abs(n)*Math.floor(p/den);
    const scalar=den===1?d(n):Math.max(d(n),d(den))+8.2;
    const signedOriginal=den===1?d(n)+14.1:Math.max(d(n)+14.1,d(den))+8.2;
    const converted=Math.max(d(wide)+14.1,d(p))+8.2;
    raw+=scalar;upper+=convert?Math.max(signedOriginal,converted):signedOriginal;
    scaled+=d(wide)+14.1;canonicalNumerator+=d(abs(n)*least/den);
    total+=wide;
   }
   // Per-kind partitions are limited by the source judge to the original
   // operands, their common-denominator conversion and all-kind computed
   // value. Bound each direct, coefficient-group, numerator-sum and folded
   // spelling independently, rather than banning short safe large numbers.
   let maxReview=upper+letter*a.length+gaps+14.1;
   let maxModel=raw+letter*a.length+gaps+14.1;
   if(a.length>1){
    const par=hasFrac?26.8:14.4;
    maxReview=Math.max(maxReview,upper+gaps+letter+par+14.1);
    maxModel=Math.max(maxModel,raw+gaps+letter+par+14.1);
    if(hasFrac){
     maxReview=Math.max(maxReview,Math.max(scaled+gaps,d(p))+8.2+letter+14.1,
        Math.max(d(total)+14.1,d(p))+8.2+letter+14.1);
     maxModel=Math.max(maxModel,Math.max(canonicalNumerator+gaps+14.1,d(least))+8.2+letter+14.1,
        Math.max(d(total)+14.1,d(p))+8.2+letter);
    }else{
     maxReview=Math.max(maxReview,d(total)+14.1+letter);
     maxModel=Math.max(maxModel,d(total)+14.1+letter);
    }
   }
   review+=maxReview;model+=maxModel;
  }
  review+=22.2*(kinds-1);model+=22.2*(kinds-1);
  // Review 322.09px @18; hints 334px @22 =273.27px @18.
  if(review>319||model>270)return false;
  if(row.id===1){
   // Retained-sign reorder path. The source judge may preserve but cannot
   // increase the original irregular/negative-operand count. Choose the
   // widest wrapping costs regardless of order, plus possible leading sign.
   const wraps=[],negativeCount=atoms.filter(a=>a.value[0]<0).length;
   let reorderWidth=22.2*(atoms.length-1)+14.1;
   for(const a of atoms){const [n,d]=a.value;
    const letter=a.kind==='M'?10.44:0;
    reorderWidth+=d===1?9.02*(a.kind==='M'&&abs(n)===1?0:digits(n))+letter:Math.max(9.02*digits(n),9.02*digits(d))+8.2+letter;
    wraps.push(d===1?28.6:40.9);
   }
   reorderWidth+=wraps.sort((a,b)=>b-a).slice(0,negativeCount).reduce((a,b)=>a+b,0);
   if(reorderWidth>319)return false;
  }
 }
 if(row.id===5){
  // Conservative retained-distributed factor width at 18px, for raw
  // inverse operations as well as exact evaluated fractions.
  const digits=n=>String(abs(n)).length, d=n=>9.02*digits(n);
  const frac=(n,m)=>Math.max(d(n),d(m))+8.2;
  const mag=(a,k)=>a[1]===1?(k==='M'&&abs(a[0])===1?0:d(a[0]))+(k==='M'?10.44:0):Math.max(d(a[0]),d(a[1]))+8.2+(k==='M'?10.44:0);
  const signWrap=a=>a[1]===1?28.6:40.9;
  let maxWidth=22.2*(atoms.length-1)+4.5;
  const sourceId=Number(row.sourceId),rawDistributed=(sourceId<6||sourceId>=11||ts.filter(t=>t.scalar).every(t=>t.scalar.value[1]>1));
  for(const t of ts){
   // A source expression containing a common denominator and scalar allows
   // reduced direct factor and division-reciprocal model, both covered.
   const rt=t.scalar?(t.op==='/'?inv(t.scalar.value):t.scalar.value):[1,1];
   const f=t.den?mul(rt,[1,t.den]):rt;
   for(const a of t.atoms){
    const val=mul(a.value,factor(t));
    const evaluated=mag(val,a.kind)+signWrap(val);
    const rawAtom=mag(a.value,a.kind)+(a.value[0]<0?signWrap(a.value):0);
    const factorWidth=f[1]===1?d(f[0]):frac(f[0],f[1]);
    const raw=t.scalar&&rawDistributed?rawAtom+22.2+factorWidth+(f[0]<0?signWrap(f):0):rawAtom;
    maxWidth+=Math.max(evaluated,raw);
   }
  }
  if(maxWidth>319)return false;
 }
 if(row.id===6||row.id===7){
  // Provisional review width envelope. 18px MathJax SVG; signed
  // parenthetic evaluated term is wider than normalized signed term.
  const digits=n=>String(abs(n)).length;
  const mag=(n,k)=>9.02*(k==='M'&&abs(n)===1?0:digits(n))+(k==='M'?10.44:0);
  const signed=(n,k)=>mag(n,k)+(n<0?28.6:0);
  let maxWidth=22.2*(ts.length-1),modelWidth=22.2*(ts.length-1)+14.1;
  const gains=[],evaluatedM=[],evaluatedN=[];
  for(const t of ts){
   const a=t.atoms[0],val=mul(a.value,factor(t));
   modelWidth+=mag(val[0],a.kind);
   const evaluated=mag(val[0],a.kind)+28.6;
   const raw=t.scalar?signed(a.value[0],a.kind)+signed(t.scalar.value[0],'N')+22.2:signed(a.value[0],a.kind);
   const maxTerm=Math.max(raw,evaluated);maxWidth+=maxTerm;
   if(a.kind==='M'){
    // A grouped coefficient uses an explicit scalar 1, unlike x.
    // Every retained raw operation is still a direct original operation.
    gains.push(9.02*digits(val[0])+28.6-maxTerm);evaluatedM.push(val[0]);
   }else evaluatedN.push(val[0]);
  }
  // Grouped coefficient sums can collect multiple evaluated monomials.
  // All add separators remain the same count. The best (widest) group
  // uses the largest gains; each group has >=2 terms. Include one possible
  // outer unary in addition to the enclosing pair and the shared letter.
  gains.sort((a,b)=>b-a);let maxGain=0;
  for(let g=1;g*2<=gains.length;g++)for(let k=2*g;k<=gains.length;k++)maxGain=Math.max(maxGain,g*(14.4+10.44+14.1)+gains.slice(0,k).reduce((a,b)=>a+b,0));
  maxWidth+=maxGain;
  if(evaluatedM.length>1){
   const groupModel=evaluatedM.reduce((a,n)=>a+9.02*digits(n),0)+evaluatedN.reduce((a,n)=>a+mag(n,'N'),0)+22.2*(ts.length-1)+14.4+10.44+14.1;
   modelWidth=Math.max(modelWidth,groupModel);
  }
  if(maxWidth>319||modelWidth>270)return false;
 }
 return true
}
function buildComposite(r,i,s,n,addOnly,target){
 const si=s-1,cap=CAPS[si],oc=OUT[si],v=pick(r,['x','a','y','b']),terms=[];
 if(i===6||i===7){
  const roles=Array.from({length:n},()=>pick(r,['M','N']));if(!roles.includes('M'))roles[rngInt(r,0,n-1)]='M';
  const compact=n>=4&&r()<.75,compactCap=compact?Math.min(5,cap):cap,compactOuter=compact?Math.min(3,oc):oc;
  const scaled=Array.from({length:n},()=>r()<(compact?.3:.5));if(!scaled.some(Boolean))scaled[rngInt(r,0,n-1)]=true;
  for(let j=0;j<n;j++){const a=plainAtom(r,roles[j],compactCap),out=j?sign(r):1;a.cap=cap;
   if(scaled[j]){let k=signed(r,compactOuter,2);if(i===7){const mx=roles[j]==='M'?50:cap;
     const bound=Math.floor(mx/abs(k));if(bound<1)return null;a.value[0]=signed(r,compact?Math.min(5,bound):bound)*k;a.cap=mx;
    }
    terms.push({out,atoms:[a],scalar:{value:[k,1],fmt:'integer'},op:i===6?'*':'/',side:i===6?pick(r,['L','R']):'R'})
   }else terms.push(atom(a,out))
  }
 }else {
  // Provisional C candidate sampling envelope; numeric bounds only, exact
  // allocation and semantics unchanged. Select eligible denominator tuples
  // directly so three-fraction problems do not depend on rejection luck.
  const ds=pick(r,displayDenTuples[i+':'+n]),p=ds.reduce((a,b)=>a*b,1);
  const signs=Array.from({length:n},(_,j)=>j&&!addOnly?sign(r):1);if(!addOnly&&!signs.includes(-1))signs[rngInt(r,1,n-1)]=-1;
  for(let j=0;j<n;j++){const ac=Math.min(9,Math.floor(9*ds[j]/p));const a=plainAtom(r,'M',ac),b=plainAtom(r,'N',ac);terms.push({out:signs[j],atoms:r()<.5?[a,b]:[b,a],den:ds[j]})}
 }
 return{id:i,rangeStage:s,letter:v,terms}
}
function adjustTarget(r,row,target){
 if(!target||target==='B')return true;
 const required=target==='Z'?['M','N']:target==='M'?['N']:['M'];
 for(const k of required){let ans=valueOf(row.terms)[k==='M'?0:1];if(zero(ans))continue;
  const slots=row.terms.flatMap(t=>t.atoms.filter(a=>a.kind===k).map(a=>[t,a]));let solved=false;
  for(const [t,a]of shuffle(r,slots)){
   const needed=add(a.value,mul(neg(ans),inv(factor(t))));
   if(zero(needed)||a.fixedSign&&Math.sign(a.value[0])!==Math.sign(needed[0]))continue;
   const d=needed[1],n=abs(needed[0]);
   if(a.fmt==='integer'&&(d!==1||n>a.cap)||a.fmt==='fraction'&&(d<2||d>a.denCap||n>a.cap)||a.fmt==='decimal'&&(10%d!==0||d===1||n*10/d>a.cap))continue;
   if(t.op==='/'&&row.id===7&&(n%abs(t.scalar.value[0])!==0||n>(a.kind==='M'?50:CAPS[row.rangeStage-1])))continue;
   a.value=needed;if(a.fmt==='decimal')a.raw=needed[0]*10/needed[1];solved=true;break
  }
  if(!solved)return false
 }
 return true
}
function validateSource(row,answers){
 const i=row.id,s=row.sourceStage-1,terms=row.terms,all=terms.flatMap(t=>t.atoms.map(a=>({a,t})));
 const bounds=(k,arr,lcap,icap)=>{const xs=all.filter(x=>x.a.kind===k);const L=xs.reduce((l,x)=>lcm(l,x.a.value[1]),1),scaled=xs.map(({a,t})=>a.value[0]*(L/a.value[1])*t.out);return L<=lcap&&scaled.every(n=>abs(n)<=icap)&&abs(scaled.reduce((x,y)=>x+y,0))<=icap};
 if(i===0){if(s===2&&all.filter(x=>abs(x.a.value[0])>=10).length>1)return false}
 if(i===1){const a=[36,48,60,60,72][s],b=[99,99,149,199,249][s];if(!['M','N'].every(k=>bounds(k,all,a,b)))return false;if(!all.some(({a})=>a.value[1]>1&&all.filter(x=>x.a.kind===a.kind).length>1))return false}
 if(i===2){const fs=all.filter(({a})=>a.value[1]>1);if(fs.length>2||fs.length&&!fs.some(({a})=>all.filter(x=>x.a.kind===a.kind).length>1))return false;
  if(!['M','N'].every(k=>bounds(k,all,12,[99,99,99,149,149][s])))return false;
  if(answers.some(([n,d])=>d===1?abs(n)>[20,20,25,30,40][s]:abs(n)>60||d>12||abs(n)>10*d))return false;
  if(fs.length&&answers.every(x=>x[1]===1)&&!(fs.length===2&&fs[0].a.kind===fs[1].a.kind&&add(mul(fs[0].a.value,[fs[0].t.out,1]),mul(fs[1].a.value,[fs[1].t.out,1]))[1]===1))return false;
 }
 if(i===3){const [n,d]=answers[0],t=terms[0];if(d===1){if(abs(n)>[29,39,49,69,99][s])return false}
  else if(t.atoms[0].fmt==='fraction'||t.scalar.fmt==='fraction'||t.atoms[0].fmt==='integer'&&t.scalar.fmt==='integer'){if(abs(n)>[19,29,39,49,59][s]||d>[19,29,39,49,59][s])return false}
  else {let a=d;for(const v of [2,5])while(a%v===0)a/=v;if(a===1){if(100%d||abs(n)*100>[499,999,1499,1999,2499][s]*d)return false}else if(abs(n)>[19,29,39,49,59][s]||d>[19,29,39,49,59][s])return false}
 }
 if(i===4){if(answers.some(([n,d])=>d===1?abs(n)>[45,81,99,99,99][s]:abs(n)>[9,12,16,20,24][s]||d>[5,9,9,9,9][s]))return false}
 if(i===5){if(s===0&&answers.some(zero))return false;if(answers.some(([n,d])=>abs(n)>[49,49,69,99,99][s]||d>[9,9,12,20,20][s]))return false}
 return true
}
function rawCandidate(r,slot,target,needNeg){
 const row=slot.id<6?buildReview(r,slot.id,slot.sourceStage,slot.stage,target,slot.chosenSource):buildComposite(r,slot.id,slot.rangeStage||slot.stage,slot.n,slot.addOnly,target);if(!row)return null;
 if(!adjustTarget(r,row,target)||!displayCandidate(row))return null;
 const a=valueOf(row.terms);if(a.some(([n,d])=>abs(n)>30||d>36)||!row.terms.some(t=>t.atoms.some(x=>x.kind==='M')))return null;
 if(target&&cat(...a)!==target)return null;
 if(row.terms.some(t=>t.den&&gcd(t.atoms.reduce((v,x)=>gcd(v,x.value[0]),t.den),t.den)>1))return null;
 if(row.id<6&&!validateSource(row,a))return null;
 if(row.id===7&&row.terms.some(t=>t.scalar&&t.atoms.some(x=>mul(x.value,inv(t.scalar.value))[1]!==1)))return null;
 row.answer=a;row.category=cat(...a);row.negative=(row.id===4&&Number(row.sourceId)>=24)||row.terms.some((t,i)=>t.scalar&&t.scalar.value[0]<0||t.atoms.some(x=>row.id===2&&!t.group&&!t.scalar?(i===0&&t.out*x.value[0]<0):x.value[0]<0));if(needNeg===true&&!row.negative||needNeg==='none'&&row.negative)return null;
 row.expression=astOf(row.terms,row.letter,row.id);row.key=identity(row.expression);return row
}
function question(row,number){
 const attrs=row.id<6?{sourceStage:row.sourceStage,sourceId:row.sourceId}:{rangeStage:row.rangeStage};
 return{type:'linear',number,id:String(row.id),variable:row.letter,expression:row.expression,answer:{variable:row.letter,coefficient:row.answer[0],constant:row.answer[1]},attrs}
}
function largest(n,w){let out=w.map(x=>Math.floor(n*x/100)),rest=n-out.reduce((a,b)=>a+b,0);const idx=w.map((x,i)=>[i,n*x%100]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);for(let i=0;i<rest;i++)out[idx[i][0]]++;return out}
function practiceSlots(s,r){const out=[];for(let id=0;id<10;id++){const ct=IDS[s-1][id];if(!ct)continue;
 if(id<6){let ar=rep([s,s+1],[Math.floor(ct/2),Math.floor(ct/2)]);if(ct%2)ar.push(pick(r,[s,s+1]));for(const st of ar)out.push({id,stage:s,sourceStage:st})}
 else if(id<8)for(const n of rep([2,3,4,5],largest(ct,T[s-1])))out.push({id,stage:s,n});
 else{const ar=Array(ct).fill(2),ns=Math.max(1,Math.min(ct-1,largest(ct,[A[s-1],100-A[s-1]])[0])),adds=shuffle(r,rep([true,false],[ns,ct-ns]));ar.forEach((n,j)=>out.push({id,stage:s,n,addOnly:adds[j]}))}
 }return shuffle(r,out)
}
function examSlots(r,p){
 const stage=p==='early'?1:4,src=p==='early'?[1,2]:[3,4,5],reviewIds=[...shuffle(r,[0,1,2]).slice(0,2),...shuffle(r,[3,4,5]).slice(0,2)];
 const zero=r()<.25,termCounts=shuffle(r,p==='early'?[2,3]:[3,4]),fractionCounts=shuffle(r,p==='early'?[2,2]:[2,3]),addOnly=shuffle(r,p==='early'?[true,false]:[r()<.5,false]);
 // Teacher 06:05 and 06:08 A approvals: consume the original draw;
 // project both approved formerly-three-group slots to two groups.
 fractionCounts[0]=fractionCounts[1]=2;
 const slots=reviewIds.map(id=>({id,stage,sourceStage:pick(r,src),sourceChoices:src}));
 for(let i=0;i<2;i++)slots.push({id:i+6,stage,rangeStage:pick(r,src),rangeChoices:src,n:termCounts[i]});
 for(let i=0;i<2;i++)slots.push({id:i+8,stage,rangeStage:pick(r,src),rangeChoices:src,n:fractionCounts[i],addOnly:addOnly[i]});
 return{slots,zero,reviewIds:[...reviewIds].sort((a,b)=>a-b),termCounts,fractionCounts,addOnly}
}
function frequency(row){
 const list=[];function count(n,d){list.push('num:'+abs(n));if(d>1)list.push('den:'+d)}
 for(const t of row.terms){for(const a of t.atoms)count(a.fmt==='decimal'?a.raw:a.value[0],a.fmt==='decimal'?1:a.value[1]);if(t.den)list.push('den:'+t.den);if(t.scalar)count(t.scalar.fmt==='decimal'?t.scalar.raw:t.scalar.value[0],t.scalar.fmt==='decimal'?1:t.scalar.value[1])}
 list.push('letter:'+row.letter);for(const a of row.answer)list.push('answer:'+abs(a[0])+'/'+a[1]);return list
}
const AXIS_M={num:50,den:11,letter:4,answer:0};for(let n=0;n<=30;n++)for(let d=1;d<=36;d++)if(gcd(n,d)===1)AXIS_M.answer++;
function frequencyState(){const f=new Map;f.stats={num:[0,0],den:[0,0],letter:[0,0],answer:[0,0]};return f}
function fee(row,freq){
 const data=Object.fromEntries(Object.entries(freq.stats).map(([k,v])=>[k,[...v]])),seen=new Map;
 for(const x of frequency(row)){const k=x.split(':',1)[0],n=(freq.get(x)||0)+(seen.get(x)||0);data[k][0]++;data[k][1]+=2*n+1;seen.set(x,(seen.get(x)||0)+1)}
 return Object.entries(data).reduce((a,[k,[N,S]])=>a+(N?AXIS_M[k]*S/(N*N)-1:0),0)
}
function addFreq(row,freq,dir=1){for(const x of frequency(row)){const k=x.split(':',1)[0],n=freq.get(x)||0,q=n+dir;freq.stats[k][0]+=dir;freq.stats[k][1]+=q*q-n*n;if(q)freq.set(x,q);else freq.delete(x)}}
function chooseCandidate(r,slot,blocked,sourceKeys,freq,target,negative,opt,budget=400){
 let best=null,score=Infinity,bestReview=1,seen=0,sourceChoice=null;
 for(let j=0;j<budget;j++){const row=rawCandidate(r,sourceChoice===null?slot:{...slot,chosenSource:Number(sourceChoice)},target,negative);if(!row||blocked.has(row.key))continue;
  // Do not let frequency score silently suppress longer source ID domains.
  // First viable fresh source class is a deterministic exercise draw. The
  // subsequent numeric optimization stays in that class for this slot.
  if(slot.id<6){if(sourceChoice===null)sourceChoice=row.sourceId;else if(sourceChoice!==row.sourceId)continue}
  const q=opt?fee(row,freq):0,review=sourceKeys.has(row.key)?1:0;if(q<score||q===score&&review<bestReview){best=row;score=q;bestReview=review}if(++seen>=8)break}
 return best
}
function improveIndexOverlap(r,rows,slots,blocked,sourceKeys,freq,opt,recent=new Set()){
 // Lowest-priority source overlap improvement, AFTER high-priority structure,
 // category/sign targets and frequency selection. Preserve category, exact
 // negative status, source/range stage and source ID (review), and never
 // accept a worse normalized complete-set frequency score.
 for(let i=0;i<rows.length;i++){
  const old=rows[i];if(!sourceKeys.has(old.key))continue;
  blocked.delete(old.key);addFreq(old,freq,-1);const oldFee=opt?fee(old,freq):0;
  const slot={...slots[i],...(old.id<6?{sourceStage:old.sourceStage,chosenSource:Number(old.sourceId)}:{rangeStage:old.rangeStage})};
  let replacement=null,best=oldFee;
  for(let j=0;j<96;j++){
   const x=rawCandidate(r,slot,old.category,old.negative?true:'none');
   if(!x||blocked.has(x.key)||sourceKeys.has(x.key)||!recent.has(old.key)&&recent.has(x.key))continue;
   const score=opt?fee(x,freq):0;
   if(score<=best+1e-12){replacement=x;best=score}
  }
  const newRow=replacement||old;rows[i]=newRow;blocked.add(newRow.key);addFreq(newRow,freq)
 }
}
function practiceStage(seed,s,previous,sourceKeys,opt=true){

 const r=engine.rngFor(seed),blocked=new Set(previous.map(getQuestionIdentity)),freq=frequencyState(),rows=[],cs={B:0,M:0,N:0,Z:0};let ng=0,nc=0;
 const slots=practiceSlots(s,r).sort((a,b)=>Number(a.id>=6)-Number(b.id>=6));
 for(const slot of slots){let target=null;if(slot.id>=6)target=['B','M','N','Z'].sort((a,b)=>({B:.7,M:.15,N:.1,Z:.05}[b]*(nc+1)-cs[b])-({B:.7,M:.15,N:.1,Z:.05}[a]*(nc+1)-cs[a]))[0];const negative=ng<NEGS[s-1]*(rows.length+1)/100;
 const row=chooseCandidate(r,slot,blocked,sourceKeys,freq,target,negative,opt,160)||chooseCandidate(r,slot,blocked,sourceKeys,freq,target,false,opt,160)||chooseCandidate(r,slot,blocked,sourceKeys,freq,null,negative,opt,200)||chooseCandidate(r,slot,blocked,sourceKeys,freq,null,false,opt,800);
 if(!row)return null;blocked.add(row.key);addFreq(row,freq);rows.push(row);if(row.id>=6){nc++;cs[row.category]++}ng+=Number(row.negative)
 }
 improveIndexOverlap(r,rows,slots,blocked,sourceKeys,freq,opt);
 let ordered=s<=2?[...shuffle(r,rows.filter(x=>x.id<6)),...shuffle(r,rows.filter(x=>x.id>=6))]:shuffle(r,rows);
 return ordered.map((x,i)=>question(x,(s-1)*100+i+1))
}
function canonicalPractice(sourceKeys,until=5){if(!Number.isInteger(until)||until<0||until>5)return null;let previous=[];for(let s=1;s<=until;s++){const qs=practiceStage(engine.practiceSeed(metadata,s),s,previous,sourceKeys);if(!qs)return null;previous.push(...qs)}return previous}
function selectExam(r,draw,blocked,sourceKeys,recent,p,opt=true){
 const requirements={B:5,M:2,N:draw.zero?0:1,Z:draw.zero?1:0},minNeg=p==='early'?6:7,bank=draw.slots.map(()=>new Map);
 for(const budget of [100,250,750]){
  for(let i=0;i<draw.slots.length;i++){const s=draw.slots[i],b=bank[i];
   for(const target of Object.keys(requirements).filter(k=>requirements[k])){
    if(s.id===3&&target!=='M'||s.id===4&&target!=='B'||(s.id===6||s.id===7)&&s.n===2&&target==='N'||s.id===9&&s.n===2&&target==='Z')continue;
    for(const negative of [true,'none']){for(let j=0;j<budget;j++){const actual={...s};if(s.sourceChoices)actual.sourceStage=pick(r,s.sourceChoices);if(s.rangeChoices)actual.rangeStage=pick(r,s.rangeChoices);const x=rawCandidate(r,actual,target,negative);if(!x||blocked.has(x.key))continue;
     if(!b.has(target))b.set(target,[]);const arr=b.get(target);if(arr.some(y=>y.key===x.key))continue;arr.push(x);if(arr.filter(y=>y.negative===(negative===true)).length>=4)break
    }}
   }
  }
  const order=Array.from({length:8},(_,i)=>i).sort((a,b)=>bank[a].size-bank[b].size),cnt={...requirements},selected=[],used=new Set(blocked),freq=frequencyState();let steps=0;
  function dfs(at,negative){
   if(++steps>120000||negative+8-at<minNeg)return false;if(at===8)return negative>=minNeg;
   const rest=order.slice(at);if(negative+rest.filter(j=>[...bank[j]].some(([k,a])=>cnt[k]&&a.some(x=>x.negative&&!used.has(x.key)))).length<minNeg)return false;
   for(const k of Object.keys(cnt))if(cnt[k]>rest.filter(j=>bank[j].get(k)?.some(x=>!used.has(x.key))).length)return false;
   const j=order[at],choices=shuffle(r,[...bank[j].entries()]).filter(([k])=>cnt[k]);
   for(const [k,a]of choices){const rows=[...a].sort((x,y)=>(Number(recent.has(x.key))-Number(recent.has(y.key)))||(opt?fee(x,freq)-fee(y,freq):0)||(Number(sourceKeys.has(x.key))-Number(sourceKeys.has(y.key))));
    for(const row of rows){if(used.has(row.key))continue;selected[j]=row;used.add(row.key);cnt[k]--;addFreq(row,freq);if(dfs(at+1,negative+Number(row.negative)))return true;addFreq(row,freq,-1);cnt[k]++;used.delete(row.key)}
   }return false
  }
  if(dfs(0,0)){improveIndexOverlap(r,selected,draw.slots,used,sourceKeys,freq,opt,recent);return [...shuffle(r,selected.slice(0,4)),...shuffle(r,selected.slice(4,6)),...shuffle(r,selected.slice(6))].map((x,i)=>question(x,i+1))}
 }
 return null
}
function generate(r,preparedOfficial){
 const err=engine.requestError(r,metadata);if(err)return{ok:false,code:err};
 // The resolver supplies verified deterministic source indexes only. No user
 // records or pre-generated exam sets. All review candidates are fresh.
 const sourceKeys=resolveSourceHistory?resolveSourceHistory():new Set();if(!(sourceKeys instanceof Set))return{ok:false,code:'INVALID_REQUEST'};
 if(r.mode==='practice'){
  const qs=practiceStage(r.seed,r.phase,r.previous,sourceKeys,true);if(!qs)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
  return{material:ID,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:qs,plan:{}}
 }
 const all=preparedOfficial===undefined?canonicalPractice(sourceKeys):preparedOfficial;if(!Array.isArray(all)||all.length!==500)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 const rgen=engine.rngFor(r.seed),draw=examSlots(rgen,r.phase),blocked=new Set(all.map(getQuestionIdentity)),recent=new Set(r.previous.map(getQuestionIdentity)),questions=selectExam(rgen,draw,blocked,sourceKeys,recent,r.phase,true);
 if(!questions)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 return{material:ID,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions,plan:{zero:draw.zero,reviewIds:draw.reviewIds,termCounts:draw.termCounts,fractionCounts:draw.fractionCounts,addOnly:draw.addOnly}}
}
return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,canonicalPracticeQuestions(until=5){const keys=resolveSourceHistory?resolveSourceHistory():new Set();return keys instanceof Set?canonicalPractice(keys,until):null}})
}
if(typeof module==='object'&&module.exports)module.exports=make122301Generator;
function make122101Validator(){
  "use strict";
  const idsByStage=[
    [5,10,10,10,10,10,10,10,25,0,0,0,0],
    [0,0,0,0,0,0,0,0,5,25,25,5,40],
    [0,2,2,2,2,2,2,3,10,15,15,5,40],
    [0,1,1,1,1,2,2,2,5,15,15,5,50],
    [0,0,1,0,1,1,1,1,5,12,13,5,60]
  ];
  const letterQuota=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
  const effQuota=[[2,3,20],[10,10,80],[8,9,68],[9,9,72],[10,9,76]];
  const formQuota=[[0,0,0,0],[10,10,10,10],[10,10,10,10],[13,12,12,13],[15,15,15,15]];
  const sizes=[[75,25,0],[0,55,45],[15,40,45],[10,35,55],[5,30,65]];
  const maxima=[9,9,12,16,20],letters=["x","a","y","b"],forms=["MNMN","MNNM","NMMN","NMNM"];
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const record=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
  const shape=(o,ks)=>record(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k));
  const array=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
  const same=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]);
  const count=(rows,fn)=>rows.reduce((a,q)=>a+Number(fn(q)),0);
  const tally=(rows,f,values)=>values.map(v=>count(rows,q=>f(q)===v));
  const exact=(r,n)=>array(r)&&r.length===2&&Number.isSafeInteger(r[0])&&r[1]===1&&BigInt(r[0])===n;
  const insist=(yes,msg)=>{if(!yes)throw Error(msg)};
  const isAdd=x=>record(x)&&x.kind==="binary"&&(x.op==="+"||x.op==="-");
  const readInteger=x=>{
    insist(shape(x,["kind","digits"])&&x.kind==="integer"&&typeof x.digits==="string"&&/^[1-9][0-9]?$/.test(x.digits),"nonzero canonical integer");
    return BigInt(x.digits);
  };
  const readVariable=(x,v)=>shape(x,["kind","name"])&&x.kind==="variable"&&x.name===v;
  function readTerm(node,letter){
    let o=node,sign=1n,grouped=false;
    if(record(o)&&o.kind==="group"){
      insist(shape(o,["kind","child"]),"malformed group");grouped=true;o=o.child;
    }
    if(record(o)&&o.kind==="unary"){
      insist(shape(o,["kind","op","child"])&&o.op==="-","only a single original negative sign");sign=-1n;o=o.child;
    }
    let kind,value;
    if(readVariable(o,letter)){kind="M";value=1n}
    else if(record(o)&&o.kind==="integer"){kind="N";value=readInteger(o)}
    else{
      insist(shape(o,["kind","op","left","right","multiplicationStyle"])&&o.kind==="binary"&&o.op==="*"&&o.multiplicationStyle==="implicit"&&readVariable(o.right,letter),"standard coefficient followed by same letter only");
      // A signed integer left operand is another literal spelling of a
      // negative monomial. Both supported forms preserve the original sign.
      let coeff=o.left;
      if(record(coeff)&&coeff.kind==="unary"){
        insist(sign===1n&&shape(coeff,["kind","op","child"])&&coeff.op==="-","no nested signs");
        sign=-1n;coeff=coeff.child;
      }
      kind="M";value=readInteger(coeff);insist(value!==1n,"coefficient one must omit 1");
    }
    insist(!grouped||sign===-1n,"parentheses only around negative monomial");
    return{kind,raw:Number(sign*value),grouped};
  }
  function readExpression(ast,letter){
    // The product AST's additive chain is left-associated. A nested additive
    // node on the right is a different grouped educational structure.
    const terms=[],ops=[];let x=ast;
    while(isAdd(x)){
      insist(shape(x,["kind","op","left","right"]),"malformed additive node");
      insist(ops.length<3,"more than four terms");
      terms.unshift(readTerm(x.right,letter));ops.unshift(x.op);x=x.left;
    }
    terms.unshift(readTerm(x,letter));
    insist(terms.length>=2&&terms.length<=4&&ops.length===terms.length-1,"two to four terms only");
    let m=0n,n=0n;
    const effective=terms.map((t,i)=>{
      const a=i>0&&ops[i-1]==="-"?-t.raw:t.raw;
      if(t.kind==="M")m+=BigInt(a);else n+=BigInt(a);
      return a;
    });
    const form=terms.map(t=>t.kind).join("");
    let id;
    if(form==="MM"){
      id=(ops[0]==="-"?4:0)+(terms[0].raw<0?2:0)+(terms[1].raw<0?1:0);
    }else if(form==="MMM")id=8;
    else if(form==="MNM")id=9;
    else if(form==="NMN")id=10;
    else if(form==="MMMM")id=11;
    else if(forms.includes(form))id=12;
    else throw Error("unapproved M/N term layout");
    const sign=effective.every(v=>v>0)?"positive":effective.every(v=>v<0)?"negative":"mixed";
    // Key encodes raw type, value, preceding educational operator, and
    // effective value. First implicit addition has the same operation as +
    // (otherwise harmless swapping of addends would spuriously differ).
    const descriptors=terms.map((t,i)=>[t.kind,t.raw,effective[i]]);
    const key=JSON.stringify(descriptors.sort((a,b)=>a[0]===b[0]?(a[1]===b[1]?a[2]-b[2]:a[1]-b[1]):(a[0]==="M"?-1:1)));
    return {terms,ops,effective,form,id,m,n,sign,key,letter,amount:terms.length};
  }
  function readQuestion(q,number,mode,phase){
    insist(record(q)&&q.type==="linear"&&q.number===number&&letters.includes(q.variable),"question type, numbering or letter");
    const a=readExpression(q.expression,q.variable);
    insist(q.id===String(a.id),"id does not agree with original signs/operations/layout");
    insist(record(q.answer)&&shape(q.answer,["variable","coefficient","constant"])&&q.answer.variable===q.variable&&exact(q.answer.coefficient,a.m)&&exact(q.answer.constant,a.n),"wrong exact coefficient or constant");
    insist(a.m>=-99n&&a.m<=99n&&a.n>=-99n&&a.n<=99n,"answer magnitude above 99");
    const upper=mode==="practice"?maxima[phase-1]:phase==="late"?16:9;
    insist(a.terms.every(t=>Math.abs(t.raw)<=upper),"original value above phase limit");
    insist((mode==="practice"?phase!==3:phase!=="late")||count(a.terms,t=>Math.abs(t.raw)>=10)<=1,"more than one original two-digit term");
    insist(mode!=="exam"||q.variable==="x","exam uses x only");
    insist(shape(q.attrs,[]),"unexpected or forged attrs");
    a.zero=a.m===0n&&a.n===0n;
    a.vanishM=a.form.includes("M")&&a.form.includes("N")&&a.m===0n&&a.n!==0n;
    a.vanishN=a.form.includes("M")&&a.form.includes("N")&&a.n===0n&&a.m!==0n;
    return a;
  }
  function practice(rows,phase,check){
    const p=phase-1;
    check(same(tally(rows,a=>a.id,Array.from({length:13},(_,i)=>i)),idsByStage[p]),"P-ID","stage ID counts");
    check(same(tally(rows,a=>a.amount,[2,3,4]),sizes[p]),"P-LENGTH","stage term counts");
    check(same(tally(rows,a=>a.letter,letters),letterQuota[p]),"P-LETTER","stage variable counts");
    check(same(tally(rows.filter(a=>a.amount>=3),a=>a.sign,["positive","negative","mixed"]),effQuota[p]),"P-SIGN","stage effective signs");
    check(same(tally(rows.filter(a=>a.id===12),a=>a.form,forms),formQuota[p]),"P-FORM","stage ID12 layouts");
    check(count(rows,a=>a.m===1n)===5&&count(rows,a=>a.m===-1n)===5,"P-ONE","stage answer coefficient ±1 exact quotas");
    check(count(rows,a=>a.zero)===3,"P-ZERO","stage whole zero quota");
    check(count(rows,a=>a.vanishM)===(phase===1?0:phase===2?5:4)&&count(rows,a=>a.vanishN)===(phase===1?0:phase===2?5:4),"P-VANISH","stage one-kind cancellation quotas");
    function block(lo,hi,fn,detail){check(rows.slice(lo-1,hi).every(fn),"P-ORDER",detail)}
    if(phase===1){
      [[1,5,0],[6,10,1],[11,15,2],[16,20,3],[36,40,4],[41,45,5],[46,50,6],[51,55,7]].forEach(([l,h,id])=>block(l,h,a=>a.id===id,"S1 fixed ID block "+l+"-"+h));
      check(same(tally(rows.slice(20,35),a=>a.id,[1,2,3]),[5,5,5]),"P-ORDER","S1 021-035");
      check(same(tally(rows.slice(55,75),a=>a.id,[4,5,6,7]),[5,5,5,5]),"P-ORDER","S1 056-075");
      [[76,77,"positive"],[78,80,"negative"],[81,100,"mixed"]].forEach(([l,h,s])=>block(l,h,a=>a.id===8&&a.sign===s,"S1 ID8 "+s));
    }else if(phase===2){
      [[1,5,8],[6,30,9],[31,55,10],[56,60,11]].forEach(([l,h,id])=>block(l,h,a=>a.id===id,"S2 fixed ID block "+l+"-"+h));
      forms.forEach((f,i)=>block(61+5*i,65+5*i,a=>a.id===12&&a.form===f,"S2 fixed ID12 layout "+f));
      check(same(tally(rows.slice(80,100),a=>a.form,forms),[5,5,5,5]),"P-ORDER","S2 181-200 ID12 shuffled forms");
      for(const id of [8,9,10,11,12]){
        const z=rows.filter(a=>a.id===id),n=idsByStage[p][id];
        check(same(tally(z,a=>a.letter,["x","a"]),[n*4/5,n/5]),"P-IDLETTER","S2 per-ID x:a "+id);
      }
      for(const id of [8,11])check(same(tally(rows.filter(a=>a.id===id),a=>a.sign,["positive","negative","mixed"]),[1,1,3]),"P-IDSIGN","S2 per-ID sign "+id);
      check(same(tally(rows.filter(a=>[9,10,12].includes(a.id)),a=>a.sign,["positive","negative","mixed"]),[8,8,74]),"P-IDSIGN","S2 mixed-ID signs");
    }else if(phase===3){
      [[1,15,2],[16,55,3],[56,100,4]].forEach(([l,h,n])=>block(l,h,a=>a.amount===n,"S3 length block "+l+"-"+h));
    }else if(phase===4){
      check(same(tally(rows.slice(0,30),a=>a.amount,[2,3,4]),[10,20,0]),"P-ORDER","S4 301-330");
      check(same(tally(rows.slice(30,100),a=>a.amount,[2,3,4]),[0,15,55]),"P-ORDER","S4 331-400");
    }
  }
  function exam(rows,phase,check){
    let quota;
    if(phase==="early")quota=[0,1,1,1,1,1,1,1,3,0,0,0,0];
    else if(phase==="middle")quota=[0,0,0,0,0,0,0,0,0,2,2,0,4];
    else{
      quota=[0,0,0,0,0,0,0,0,0,1,1,1,4];
      const d=rows[0]?.id;
      check([4,5,6,7].includes(d),"E-DRAW","late two-term selected ID4-7");
      if([4,5,6,7].includes(d))quota[d]=1;
    }
    check(same(tally(rows,a=>a.id,Array.from({length:13},(_,i)=>i)),quota),"E-ID","exam fixed ID quotas");
    const lengths=phase==="early"?[7,3,0]:phase==="middle"?[0,4,4]:[1,2,5];
    const order=lengths.flatMap((n,i)=>Array(n).fill(i+2));
    check(same(rows.map(a=>a.amount),order),"E-ORDER","exam fixed term-count order");
    check(same(tally(rows.filter(a=>a.amount>=3),a=>a.sign,["positive","negative","mixed"]),phase==="early"?[0,0,3]:phase==="middle"?[0,1,7]:[0,0,7]),"E-SIGN","exam effective sign quotas");
    check(same(tally(rows.filter(a=>a.id===12),a=>a.form,forms),phase==="early"?[0,0,0,0]:[1,1,1,1]),"E-FORM","exam ID12 four layouts");
    check(count(rows,a=>a.m===1n||a.m===-1n)===1,"E-ONE","one answer with coefficient ±1");
    check(count(rows,a=>a.zero)<=1,"E-ZERO","at most one whole zero");
    if(phase!=="early")check(count(rows,a=>a.vanishM)===1&&count(rows,a=>a.vanishN)===1,"E-VANISH","one each cancellation");
  }
  function validate(r,set){
    const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
    try{
      const p=r?.phase,mode=r?.mode;
      insist(record(r)&&r.material==="122101"&&typeof r.seed==="string"&&r.seed.length>0&&r.seed.length<=1024,"request identity/seed");
      insist(mode==="practice"?Number.isInteger(p)&&p>=1&&p<=5:mode==="exam"&&["early","middle","late"].includes(p),"request mode/phase");
      const expected=mode==="practice"?100:p==="early"?10:8;
      insist(r.count===expected&&array(r.previous),"request count/history type");
      insist(mode!=="practice"||r.seed===["mathlab","122101",1,p,"practice"].join(":"),"practice seed must be approved deterministic seed");
      insist(mode==="practice"?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===expected,"request history length");
      insist(record(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==="122101-main"&&record(set.plan)&&array(set.questions)&&set.questions.length===expected,"candidate envelope");
      const parse=(qs,offset,mode,phase)=>{
        const rows=qs.map((q,i)=>{try{return readQuestion(q,offset+i+1,mode,phase)}catch(e){check(false,"QUESTION",String(offset+i+1)+": "+e.message);return null}});
        return rows.includes(null)?null:rows;
      };
      insist(shape(set.plan,["drawId","zeroTarget","signTarget"]),"candidate plan shape");
      const plan=set.plan;
      if(mode==="practice")insist(plan.drawId===null&&plan.zeroTarget===3&&plan.signTarget===null,"practice plan fixed targets");
      else insist((p==="late"?[4,5,6,7].includes(plan.drawId):plan.drawId===null)&&[0,1].includes(plan.zeroTarget)&&["plus","minus"].includes(plan.signTarget),"exam plan targets");
      const seen=new Set(),old=[],curr=parse(set.questions,mode==="practice"?(p-1)*100:0,mode,p);
      const dedup=(rows,keys,code)=>{for(const a of rows){check(!keys.has(a.key),code,"duplicate original mathematical structure");keys.add(a.key)}};
      if(mode==="practice"){
        for(let s=1;s<p;s++){
          const hist=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,mode,s);
          if(hist){practice(hist,s,check);dedup(hist,seen,"P-DUP");old.push(...hist)}
        }
        if(curr){practice(curr,p,check);dedup(curr,seen,"P-DUP")}
      }else{
        if(r.previous.length){
          const hist=parse(r.previous,0,mode,p);
          if(hist){exam(hist,p,check);dedup(hist,seen,"E-HISTORY-DUP");old.push(...hist)}
        }
        if(curr){exam(curr,p,check);dedup(curr,new Set(),"E-DUP")}
      }
      const metrics={};
      if(curr){
        check(plan.zeroTarget===count(curr,a=>a.zero),"PLAN-ZERO","declared zero target differs from original mathematics");
        if(mode==="exam"){
          check((plan.signTarget==="plus"?count(curr,a=>a.m===1n):count(curr,a=>a.m===-1n))===1,"PLAN-SIGN","declared answer sign target differs");
          if(p==="late")check(plan.drawId===curr[0].id,"PLAN-DRAW","declared selected ID differs from original expression");
        }
        const frequency=rows=>{
          const v={};for(const q of rows)for(const t of q.terms){const a=Math.abs(t.raw);v[a]=(v[a]||0)+1}
          return {counts:v,squaredSum:Object.values(v).reduce((n,c)=>n+c*c,0)};
        };
        metrics.frequency=frequency(curr);
        if(mode==="practice")metrics.cumulativeFrequency=frequency([...old,...curr]);
        else{
          const previousKeys=new Set(old.map(a=>a.key));metrics.previousOverlap=count(curr,a=>previousKeys.has(a.key));
          if(p==="late")metrics.lateId=curr[0].id;
        }
      }
      return {ok:errors.length===0,errors,metrics};
    }catch(e){check(false,"ENVELOPE",e.message);return {ok:false,errors}}
  }
  return Object.freeze({readOne:readQuestion,allowed:(id,st)=>idsByStage[st-1][id]>0});
}

function make122102Validator(){
"use strict";
const I=[[5,10,10,10,10,10,10,15,20,0,0,0,0],[0,0,0,0,0,0,0,0,10,25,25,5,35],[1,2,2,2,3,3,3,4,10,15,15,5,35],[0,1,1,1,2,3,3,4,5,15,15,5,45],[0,0,1,1,1,2,2,3,4,13,13,5,55]];
const T=[[80,20,0],[0,60,40],[20,40,40],[15,35,50],[10,30,60]],C=[[20,20,25,25,10],[15,15,25,25,20],[10,15,25,25,25],[10,10,25,25,30],[5,10,25,25,35]];
const TF=[[15,65,5,10,5,0,0,0,0],[0,0,5,30,25,5,15,15,5],[4,16,3,17,20,3,12,15,10],[3,12,2,13,20,2,13,20,15],[2,8,1,9,20,2,13,25,20]];
const TOTAL=[185,240,245,263,280],PROPER=[130,144],PROPER_GOAL=[null,null,55,50,45];
const F12=[[0,0,0,0,0,0,0,0],[2,2,5,4,5,6,7,4],[1,1,3,3,5,6,7,9],[1,1,5,4,3,9,8,14],[1,1,4,3,5,11,11,19]];
const LAYOUT=[[0,0,0,0],[12,6,5,12],[12,6,5,12],[15,8,7,15],[19,9,8,19]],F11=[[0,0,0,0],[1,1,2,1],[1,1,2,1],[0,1,3,1],[0,1,3,1]];
const SIG=[[2,2,16],[10,10,80],[8,8,64],[6,9,70],[5,10,75]],S2={8:[1,1,8],9:[3,2,20],10:[2,3,20],11:[1,1,3],12:[3,3,29]};
const LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const SPECIAL=[[5,5,3,0,0],[5,5,3,5,5],[5,5,3,4,4],[5,5,3,4,4],[5,5,3,4,4]];
const BOUNDS=[[9,9,9,36,99],[9,9,9,48,99],[12,12,12,60,149],[16,15,12,60,199],[20,18,12,72,249]];
// E03: independent effort objectives, the S1 5 percentage point residual is
// not allocated by fiat, and no goal is an adoption condition.
const GOAL=[[25,40,30],[25,35,40],[25,35,40],[20,35,45],[20,30,50]];
const ET=[[6,2,0],[0,3,3],[0,2,4]],EC=[[1,2,2,2,1],[1,1,1,2,1],[0,1,1,2,2]];
const ETF=[[2,4,0,1,1,0,0,0,0],[0,0,0,2,1,0,1,1,1],[0,0,0,1,1,0,1,1,2]],EP=[10,9,9],EF=[15,16,18],ES=[[0,0,2],[0,1,5],[0,0,6]],EB=[[9,9,9,36,99],[9,9,9,36,99],[16,15,12,48,99]],EG=[[2,3,3],[2,3,3],[2,2,4]];
const phases=['early','middle','late'],letters=['x','a','y','b'],layouts=['MNMN','MNNM','NMMN','NMNM'],signs=['positive','negative','mixed'],tfKeys=['2,1','2,2','3,1','3,2','3,3','4,1','4,2','4,3','4,4'],f12keys=['1,0','0,1','2,0','0,2','1,1','2,1','1,2','2,2'],kinds=['integer','proper','improper'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>record(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]),count=(a,f)=>a.reduce((n,x)=>n+Number(f(x)),0),tally=(a,f,ks)=>ks.map(k=>count(a,q=>f(q)===k)),sum=a=>a.reduce((s,x)=>s+x,0);
const abs=x=>x<0n?-x:x,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y!==0n){const r=x%y;x=y;y=r}return x};
const lcm=(x,y)=>x/gcd(x,y)*y;
function require_(ok,code,detail){if(!ok)throw Object.assign(Error(detail),{code})}
const rreduce=(n,d)=>{const g=gcd(n,d);return[n/g,d/g]};
const plus=(a,b)=>rreduce(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
const isLetter=(x,v)=>shape(x,['kind','name'])&&x.kind==='variable'&&x.name===v;
const isSum=x=>record(x)&&x.kind==='binary'&&(x.op==='+'||x.op==='-');
function integer(x){
 require_(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','nonzero canonical positive integer literal expected');
 return BigInt(x.digits);
}
function magnitude(x){
 if(record(x)&&x.kind==='fraction'){
  require_(shape(x,['kind','numerator','denominator']),'FRACTION','malformed fraction');
  const n=integer(x.numerator),d=integer(x.denominator);
  require_(d>=2n,'FRACTION','fraction denominator ≥2');
  require_(gcd(n,d)===1n,'UNREDUCED','original fraction is not reduced');
  return[n,d];
 }
 return[integer(x),1n];
}
function readTerm(node,v){
 let x=node,s=1n,grouped=false,type='N',pair;
 if(record(x)&&x.kind==='group'){require_(shape(x,['kind','child']),'FORM','malformed group');x=x.child;grouped=true}
 if(record(x)&&x.kind==='unary'){require_(shape(x,['kind','op','child'])&&x.op==='-','FORM','only one negative sign allowed');s=-1n;x=x.child}
 if(isLetter(x,v)){type='M';pair=[1n,1n]}
 else if(record(x)&&x.kind==='binary'){
  require_(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&isLetter(x.right,v),'FORM','coefficient must precede the same letter as implicit monomial');
  type='M';let coeff=x.left;
  if(record(coeff)&&coeff.kind==='unary'){
   require_(s===1n&&shape(coeff,['kind','op','child'])&&coeff.op==='-','FORM','invalid nested sign');
   s=-1n;coeff=coeff.child;
  }
  pair=magnitude(coeff);require_(pair[0]!==1n||pair[1]!==1n,'FORM','coefficient one must omit 1');
 }else pair=magnitude(x);
 require_(!grouped||s===-1n,'FORM','parentheses only around negative single term');
 return{kind:type,n:s*pair[0],d:pair[1]};
}
function readAST(ast,v){
 const terms=[],ops=[];let x=ast;
 while(isSum(x)){
  require_(shape(x,['kind','op','left','right'])&&ops.length<3,'FORM','malformed or overlong top-level sum');terms.unshift(readTerm(x.right,v));ops.unshift(x.op);x=x.left;
 }
 terms.unshift(readTerm(x,v));require_(terms.length>=2&&terms.length<=4,'FORM','2 to 4 terms required');
 return{terms,ops};
}
const answerType=([n,d])=>d===1n?'integer':abs(n)<d?'proper':'improper';
function readQ(q,num,mode,phase){
 require_(record(q)&&q.type==='linear'&&q.number===num&&letters.includes(q.variable),'QUESTION','type, number, variable');
 require_(shape(q.attrs,[]),'ATTRS','unexpected or forged attrs');
 const {terms,ops}=readAST(q.expression,q.variable),form=terms.map(t=>t.kind).join('');
 let id;if(form==='MM')id=(ops[0]==='-'?4:0)+(terms[0].n<0n?2:0)+(terms[1].n<0n?1:0);
 else if(form==='MMM')id=8;else if(form==='MNM')id=9;else if(form==='NMN')id=10;else if(form==='MMMM')id=11;else if(layouts.includes(form))id=12;else require_(false,'ID','unapproved term layout');
 require_(q.id===String(id),'ID','forged id');
 require_(mode!=='exam'||q.variable==='x','LETTER','exam variable must be x');
 const bounds=(mode==='practice'?BOUNDS[phase-1]:EB[phases.indexOf(phase)]).map(BigInt);
 const effective=terms.map((t,i)=>i>0&&ops[i-1]==='-'?-t.n:t.n);
 const sign=effective.every(n=>n>0n)?'positive':effective.every(n=>n<0n)?'negative':'mixed';
 const flags=new Set(),types=[],fractionGroups=[],answer=[],numFractions=[],freq={integer:[],numerator:[],denominator:[]};let proper=0,total=0;
 for(const t of terms){
  require_(t.d===1n?abs(t.n)<=bounds[0]:abs(t.n)<=bounds[1]&&t.d<=bounds[2],'RANGE','original integer, numerator or denominator exceeds limit');
  if(t.d===1n)freq.integer.push(Number(abs(t.n)));
  else{total++;proper+=Number(abs(t.n)<t.d);freq.numerator.push(Number(abs(t.n)));freq.denominator.push(Number(t.d))}
 }
 for(const k of ['M','N']){
  const group=terms.map((t,i)=>({...t,e:effective[i]})).filter(t=>t.kind===k),f=group.filter(t=>t.d>1n),frac=f.length;numFractions.push(frac);
  const a=group.reduce((r,t)=>plus(r,[t.e,t.d]),[0n,1n]);answer.push(a);
  if(group.length>=2){
   const common=group.reduce((d,t)=>lcm(d,t.d),1n);
   require_(common<=bounds[3],'LCM','same-kind group LCM exceeds limit');
   const scaled=group.map(t=>t.e*(common/t.d));
   require_(scaled.every(n=>abs(n)<=bounds[4]),'SCALED_NUMERATOR','common denominator numerator exceeds limit');
   require_(abs(scaled.reduce((s,n)=>s+n,0n))<=bounds[4],'SCALED_SUM','signed numerator sum exceeds limit');
   if(frac){
    fractionGroups.push(k);types.push(answerType(a));
    if(frac<group.length)flags.add(2);
    if(frac>=2){
     const ds=[...new Set(f.map(t=>Number(t.d)))].map(BigInt),largest=ds.reduce((a,b)=>a>b?a:b);
     if(ds.length===1)flags.add(1);
     else if(ds.every(d=>largest%d===0n))flags.add(3);
     else{
      let pairwise=true;for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)if(gcd(ds[i],ds[j])!==1n)pairwise=false;
      flags.add(pairwise?4:5);
     }
    }
   }
  }
  require_(abs(a[0])<=99n&&a[1]<=99n&&(a[1]===1n||abs(a[0])<=20n*a[1]),'ANSWER_RANGE','final exact answer outside bounds');
 }
 require_(fractionGroups.length>0&&flags.size>0,'FRACTION_REQUIRED','fraction calculation in a repeated same-kind group required');
 const exact=(r,a)=>dense(r)&&r.length===2&&r.every(Number.isSafeInteger)&&BigInt(r[0])===a[0]&&BigInt(r[1])===a[1];
 require_(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===q.variable&&exact(q.answer.coefficient,answer[0])&&exact(q.answer.constant,answer[1]),'ANSWER','incorrect or unreduced exact answer');
 const [m,n]=answer;const both=form.includes('M')&&form.includes('N'),special=[Number(m[0]===m[1]),Number(m[0]===-m[1]),Number(m[0]===0n&&n[0]===0n),Number(both&&m[0]===0n&&n[0]!==0n),Number(both&&n[0]===0n&&m[0]!==0n)];
 const des=terms.map((t,i)=>[t.kind,Number(t.n),Number(t.d),Number(effective[i])]);
 des.sort((a,b)=>a[0]!==b[0]?(a[0]==='M'?-1:1):a[1]!==b[1]?a[1]-b[1]:a[2]!==b[2]?a[2]-b[2]:a[3]-b[3]);
 return {id,form,letter:q.variable,amount:terms.length,total,proper,main:Math.max(...flags),flags:[...flags].sort((a,b)=>a-b),sign,tf:terms.length+','+total,f12:numFractions.join(','),fractionGroups:fractionGroups.length,types,special,key:JSON.stringify(des),freq};
}
function practice(rows,p,check){
 const s=p-1,y12=rows.filter(r=>r.id===12),y11=rows.filter(r=>r.id===11),sg=rows.filter(r=>r.amount>=3);
 check(same(tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),I[s]),'P-ID','ID quotas');
 check(same(tally(rows,r=>r.amount,[2,3,4]),T[s]),'P-LENGTH','term quotas');
 check(same(tally(rows,r=>r.tf,tfKeys),TF[s]),'P-TF','term/fraction cross quotas');
 check(sum(rows.map(r=>r.total))===TOTAL[s],'P-FTOTAL','total fraction quota');
 if(p<=2)check(sum(rows.map(r=>r.proper))===PROPER[s],'P-PROPER','fixed proper fraction quota');
 check(same(tally(rows,r=>r.main,[1,2,3,4,5]),C[s]),'P-CLASS','main denominator quotas');
 check(same(tally(y12,r=>r.form,layouts),LAYOUT[s]),'P-ID12-FORM','ID12 four forms');
 check(same(tally(y12,r=>r.f12,f12keys),F12[s]),'P-ID12-FRAC','ID12 M,N fraction counts');
 check(same(tally(y11,r=>r.total,[1,2,3,4]),F11[s]),'P-ID11-FRAC','ID11 fraction counts');
 check(same(tally(sg,r=>r.sign,signs),SIG[s]),'P-SIGN','effective sign quotas');
 check(same(tally(rows,r=>r.letter,letters),LETTER[s]),'P-LETTER','variable quotas');
 check(same(SPECIAL[s].map((_,i)=>sum(rows.map(r=>r.special[i]))),SPECIAL[s]),'P-SPECIAL','special answer quotas');
 const block=(a,b)=>rows.slice(a-1,b),all=(a,b,fn,msg)=>check(block(a,b).every(fn),'P-ORDER',msg);
 const difficulty=(a,b)=>{const q=block(a,b);check(q.every((r,i)=>!i||q[i-1].main<=2||r.main>2),'P-DIFFICULTY','base block '+a+'-'+b)};
 if(p===1){
  [[1,5,0],[6,10,1],[11,15,2],[16,20,3],[36,40,4],[41,45,5],[46,50,6],[51,55,7]].forEach(([a,b,id])=>{all(a,b,r=>r.id===id,'S1 fixed ID'+id);difficulty(a,b)});
  check(same(tally(block(21,35),r=>r.id,[1,2,3]),[5,5,5]),'P-ORDER','S1 021–035');
  check(same(tally(block(56,80),r=>r.id,[4,5,6,7]),[5,5,5,10]),'P-ORDER','S1 056–080');
  [[81,82,'positive'],[83,84,'negative'],[85,100,'mixed']].forEach(([a,b,sign])=>all(a,b,r=>r.id===8&&r.sign===sign,'S1 ID8 '+sign));difficulty(81,82);difficulty(83,84);
 }else if(p===2){
  [[1,10,8],[11,35,9],[36,60,10],[61,65,11],[66,100,12]].forEach(([a,b,id])=>all(a,b,r=>r.id===id,'S2 ID'+id));
  [[1,10],[11,35],[36,60],[61,65],[66,70],[71,75],[76,80],[81,85]].forEach(([a,b])=>difficulty(a,b));
  layouts.forEach((l,i)=>all(66+5*i,70+5*i,r=>r.form===l,'S2 ID12 form '+l));
  check(same(tally(block(86,100),r=>r.form,layouts),[7,1,0,7]),'P-ORDER','S2 186–200');
  for(const id of [8,9,10,11,12]){const a=rows.filter(r=>r.id===id),n=I[s][id];check(same(tally(a,r=>r.letter,['x','a']),[4*n/5,n/5]),'P-IDLETTER','S2 ID '+id+' letter');check(same(tally(a,r=>r.sign,signs),S2[id]),'P-IDSIGN','S2 ID '+id+' sign')}
 }else if(p===3)[[1,20,2],[21,60,3],[61,100,4]].forEach(([a,b,n])=>all(a,b,r=>r.amount===n,'S3 term-count order'));
 else if(p===4){check(same(tally(block(1,30),r=>r.amount,[2,3,4]),[15,15,0]),'P-ORDER','S4 301–330');check(same(tally(block(31,100),r=>r.amount,[2,3,4]),[0,20,50]),'P-ORDER','S4 331–400')}
}
function exam(rows,p,check){
 const s=phases.indexOf(p),a=tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),y12=rows.filter(r=>r.id===12);
 if(s===0)check(a[0]===0&&a[1]+a[2]+a[3]===2&&a.slice(1,4).every(n=>n<=1)&&a.slice(4,8).every(n=>n===1)&&a[8]===2&&a.slice(9).every(n=>n===0),'E-ID','early ID quota');
 else{
  const expected=s===1?[0,0,0,0,0,0,0,0,1,1,1,0,3]:[0,0,0,0,0,0,0,0,0,1,1,1,3];
  check(same(a,expected),'E-ID','middle/late ID quota');
  const f=tally(y12,r=>r.form,layouts);check(f[0]===1&&f[3]===1&&f[1]+f[2]===1,'E-ID12-FORM','ID12 layouts');
  check(same(tally(y12,r=>r.fractionGroups,[1,2]),[1,2]),'E-ID12-GROUP','ID12 one/two actual fraction-calculation groups');
 }
 check(same(rows.map(r=>r.amount),ET[s].flatMap((n,i)=>Array(n).fill(i+2))),'E-ORDER','fixed term count/order');
 check(same(tally(rows,r=>r.tf,tfKeys),ETF[s]),'E-TF','term/fraction cross quota');
 check(same(tally(rows,r=>r.main,[1,2,3,4,5]),EC[s]),'E-CLASS','main denominator quota');
 check(sum(rows.map(r=>r.total))===EF[s]&&sum(rows.map(r=>r.proper))===EP[s],'E-FRACTION-KIND','fixed proper/improper and total');
 check(same(tally(rows.filter(r=>r.amount>=3),r=>r.sign,signs),ES[s]),'E-SIGN','effective signs');
 check(rows.every(r=>r.letter==='x'),'E-LETTER','x only');
 const special=Array.from({length:5},(_,i)=>sum(rows.map(r=>r.special[i])));check(special[0]+special[1]===1&&special[2]<=1&&special[3]===(s===0?0:1)&&special[4]===(s===0?0:1),'E-SPECIAL','special answer quotas');
}
function metrics(rows,mode,p,old){
 const answerTypes=tally(rows.flatMap(r=>r.types),r=>r,kinds),answerCount=sum(answerTypes),fractionCount=sum(rows.map(r=>r.total)),properCount=sum(rows.map(r=>r.proper)),frequency={};
 let weighted=0;
 for(const [key,w] of [['integer',1],['numerator',1],['denominator',2]]){
  const nums=rows.flatMap(r=>r.freq[key]),counts={};for(const n of nums)counts[n]=(counts[n]||0)+1;const square=sum(Object.values(counts).map(n=>n*n)),normal=nums.length?square/nums.length:0;frequency[key]={counts,squaredSum:square,count:nums.length,normalized:normal};weighted+=w*normal;
 }
 const goal=mode==='practice'?GOAL[p-1]:EG[phases.indexOf(p)],goalDeviation=answerTypes.map((n,i)=>(mode==='practice'?(answerCount?100*n/answerCount:0):n)-goal[i]);
 const hist=new Set(old.map(r=>r.key));
 return{answerTypes,answerCount,goal,goalDeviation,fractionCount,properCount,properPercent:fractionCount?100*properCount/fractionCount:null,properGoal:mode==='practice'?PROPER_GOAL[p-1]:null,frequency,weightedNormalized:weighted,previousOverlap:count(rows,r=>hist.has(r.key))};
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  const mode=r?.mode,p=r?.phase;require_(record(r)&&r.material==='122102'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request identity or seed');
  require_(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&phases.includes(p),'ENVELOPE','mode or phase');
  const n=mode==='practice'?100:p==='early'?8:6;
  require_(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','request history count');
  require_(mode!=='practice'||r.seed===['mathlab','122102',1,p,'practice'].join(':'),'SEED','canonical product practice seed required');
  require_(record(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122102-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate envelope');
  require_(shape(set.plan,['drawId','drawForm']),'PLAN','plan keys');
  if(mode==='practice')require_(set.plan.drawId===null&&set.plan.drawForm===null,'PLAN','practice plan');
  else if(p==='early')require_([1,2,3].includes(set.plan.drawId)&&set.plan.drawForm===null,'PLAN','early omitted ID');
  else require_(set.plan.drawId===null&&['MNNM','NMMN'].includes(set.plan.drawForm),'PLAN','middle/late selected ID12 form');
  const parse=(q,offset,ph)=>{const a=q.map((x,i)=>{try{return readQ(x,offset+i+1,mode,ph)}catch(e){check(false,e.code||'QUESTION',String(offset+i+1)+': '+e.message);return null}});return a.includes(null)?null:a};
  const keys=new Set(),old=[],curr=parse(set.questions,mode==='practice'?(p-1)*100:0,p);
  const dedup=(rows,h,code)=>{for(const x of rows){check(!h.has(x.key),code,'duplicate original mathematical identity; no unproved reuse');h.add(x.key)}};
  if(mode==='practice'){
   for(let s=1;s<p;s++){const a=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);if(a){practice(a,s,check);dedup(a,keys,'P-DUP');old.push(...a)}}
   if(curr){practice(curr,p,check);dedup(curr,keys,'P-DUP')}
  }else{
   if(r.previous.length){const a=parse(r.previous,0,p);if(a){exam(a,p,check);dedup(a,keys,'E-HISTORY-DUP');old.push(...a)}}
   if(curr){
    exam(curr,p,check);dedup(curr,new Set(),'E-DUP');
    if(p==='early')check(!curr.some(x=>x.id===set.plan.drawId),'PLAN-DRAW','omitted ID actually appears');
    else check(count(curr,x=>x.id===12&&x.form===set.plan.drawForm)===1,'PLAN-DRAW','selected ID12 form differs');
   }
  }
  return {ok:errors.length===0,errors,metrics:curr?metrics(curr,mode,p,old):{}};
 }catch(e){check(false,e.code||'ENVELOPE',e.message);return{ok:false,errors}}
}
return Object.freeze({readOne:readQ,allowed:(id,st)=>I[st-1][id]>0});
}

function make122103Validator(){
"use strict";
const ID=[[5,5,5,15,10,10,5,15,10,10,10,0,0],[4,4,4,10,9,9,5,20,13,12,10,0,0],[3,3,3,9,6,6,5,17,12,12,10,14,0],[3,3,3,7,5,4,4,15,11,10,5,20,10],[2,2,2,6,4,4,3,17,10,10,0,20,20]];
const PAREN=[[60,40,0],[50,50,0],[40,60,0],[30,60,10],[20,60,20]],TERMS=[[50,50,0,0],[40,60,0,0],[30,50,20,0],[25,45,20,10],[20,40,20,20]],FRACTIONS=[[2,3,0,0],[4,6,0,0],[4,7,4,0],[5,8,5,2],[5,10,5,5]];
const LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]],SIGNS=[[49,21,70],[45,30,75],[32,32,96],[27,36,117],[20,40,140]];
const ANSWERS=[[85,4,4,6,1],[80,5,5,8,2],[75,7,7,8,3],[75,7,7,8,3],[75,7,7,8,3]],FANS=[[1,2,2],[2,4,4],[3,6,6],[4,8,8],[5,10,10]];
const MAX_P=[2,2,2,3,3],MAX_IN=[2,2,3,3,3],MAX_N=[4,4,5,6,6],INT=[9,9,9,12,15],ANS_INT=[20,20,25,30,40],INTER=[99,99,99,149,149],GOAL_PROPER=[80,75,70,65,60];
const EP=[[4,4,0],[2,4,0],[1,4,1]],EN=[[3,5,0,0],[2,3,1,0],[1,3,1,1]],EG=[[1,2,1,1,3,0,0],[0,2,0,1,2,1,0],[0,1,0,0,3,1,1]],EF=[0,1,1],EINT=[9,9,15],EANSWER=[20,25,40],EINTER=[99,99,149],E_ST=[2,3,5];
const letters=['x','a','y','b'],phases=['early','middle','late'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>record(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),count=(a,f)=>a.reduce((n,x)=>n+Number(f(x)),0),tally=(a,f,ks)=>ks.map(k=>count(a,x=>f(x)===k)),sum=a=>a.reduce((s,n)=>s+n,0);
const abs=x=>x<0n?-x:x,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y){const r=x%y;x=y;y=r}return x},lcm=(x,y)=>x/gcd(x,y)*y;
const reduced=(n,d)=>{const g=gcd(n,d);return[n/g,d/g]},plus=(a,b)=>reduced(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
function require_(ok,code,detail){if(!ok)throw Object.assign(Error(detail),{code})}
const variable=(x,v)=>shape(x,['kind','name'])&&x.kind==='variable'&&x.name===v;
const additive=x=>record(x)&&x.kind==='binary'&&(x.op==='+'||x.op==='-');
function integer(x){
 require_(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','positive canonical nonzero integer literal required');return BigInt(x.digits);
}
function magnitude(x){
 if(record(x)&&x.kind==='fraction'){
  require_(shape(x,['kind','numerator','denominator']),'FRACTION','fraction structure');
  const n=integer(x.numerator),d=integer(x.denominator);
  require_(d>=2n,'FRACTION','fraction positive denominator ≥2');
  require_(gcd(n,d)===1n,'UNREDUCED','original fraction is not reduced');
  return[n,d];
 }
 return[integer(x),1n];
}
function atom(x,v){
 if(variable(x,v))return{kind:'M',n:1n,d:1n};
 if(record(x)&&x.kind==='binary'){
  require_(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&variable(x.right,v),'FORM','standard coefficient preceding same letter only');
  const[n,d]=magnitude(x.left);require_(n!==1n||d!==1n,'FORM','coefficient one must omit 1');return{kind:'M',n,d};
 }
 // In the original equation only a monomial can be an ungrouped member;
 // nested multi-term expressions, decimal, grouped negative node, etc. fail.
 require_(!record(x)||x.kind==='integer'||x.kind==='fraction','FORM','unapproved atom or nested parentheses');
 const[n,d]=magnitude(x);return{kind:'N',n,d};
}
function first(x){
 if(record(x)&&x.kind==='unary'){
  require_(shape(x,['kind','op','child'])&&x.op==='-','FORM','one leading negative sign only');
  return{node:x.child,sign:-1n};
 }
 return{node:x,sign:1n};
}
function chain(ast,max,read){
 // Left-associated additive chain. A right additive subtree without a group
 // is not a separate original boundary. Do not silently distribute a tree.
 const out=[];let x=ast;
 while(additive(x)){
  require_(shape(x,['kind','op','left','right'])&&out.length<max-1,'FORM','additive chain malformed or exceeds term bound');
  out.unshift(read(x.right,x.op==='-'?-1n:1n,false));x=x.left;
 }
 const head=first(x);out.unshift(read(head.node,head.sign,true));return out;
}
function readOriginal(expr,v,st){
 const groups=chain(expr,6,(node,outer)=>{
  if(record(node)&&node.kind==='group'){
   require_(shape(node,['kind','child']),'GROUP','malformed original group');
   const terms=chain(node.child,MAX_IN[st-1],(a,sign)=>{
    const t=atom(a,v);return{...t,n:t.n*sign};
   });
   require_(terms.length>=2&&terms.length<=MAX_IN[st-1],'GROUP_COUNT','multi-term group length out of range');
   require_(terms.some(t=>t.kind==='M')&&terms.some(t=>t.kind==='N'),'GROUP_TYPES','every group must contain both M and N');
   return{paren:true,outer,terms};
  }
  const t=atom(node,v);return{paren:false,outer,terms:[t]};
 });
 return groups;
}
function idOf(g){
 const n=g.filter(a=>a.paren).length,one=g.length-n,p=g[0]?.paren,s=g[0]?.outer,t=g[1]?.outer;
 if(n===1&&one===1){if(p)return s===1n?(t===1n?0:1):(t===1n?4:5);return t===1n?2:3}
 if(n===2&&one===0)return s===1n?(t===1n?6:7):(t===1n?8:9);
 if(n===1&&one>=2)return 10;if(n===2&&one>=1)return 11;if(n===3&&one===0)return 12;
 require_(false,'ID','unapproved group and singleton structure');
}
const groupId=id=>id<=2?0:id<=5?1:id===10?2:id===6?3:id<=9?4:id===11?5:6;
function keyOf(g){
 const compareTerm=(a,b)=>a[0]!==b[0]?(a[0]==='M'?-1:1):a[1]!==b[1]?a[1]-b[1]:a[2]-b[2];
 const orient=k=>{
  const boundaries=g.map(x=>x.terms.map(t=>[t.kind,Number(t.n*x.outer*k),Number(t.d)]).sort(compareTerm));
  boundaries.sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0});
  return JSON.stringify(boundaries);
 };
 const a=orient(1n),b=orient(-1n);return a<b?a:b;
}
function answerClass(a,b){if(a[0]===0n&&b[0]===0n)return 4;if(b[0]===0n)return 1;if(a[0]===0n)return 2;return abs(a[0])===a[1]?3:0}
function fractionAnswer(a,b){const f=[a,b].filter(x=>x[1]>1n);return !f.length?0:f.some(x=>abs(x[0])>x[1])?2:1}
function readQ(q,number,mode,p){
 require_(record(q)&&q.type==='linear'&&q.number===number&&letters.includes(q.variable),'QUESTION','question number, type or variable invalid');
 require_(shape(q.attrs,[]),'ATTRS','unexpected or forged attrs');
 require_(mode!=='exam'||q.variable==='x','LETTER','exam x only');
 const si=mode==='practice'?p-1:E_ST[phases.indexOf(p)]-1,stage=si+1;
 const groups=readOriginal(q.expression,q.variable,stage),pg=count(groups,g=>g.paren),nt=sum(groups.map(g=>g.terms.length));
 require_(pg>=1&&pg<=MAX_P[si]&&nt>=3&&nt<=MAX_N[si],'GROUP_COUNT','bracket number or whole term count outside limits');
 const id=idOf(groups);require_(q.id===String(id),'ID','claimed id differs from original structure');
 const extent=groups.flatMap(g=>g.terms.map(t=>({...t,e:t.n*g.outer})));
 const p_signs=[],mixedFirst=[],outside=[],frequency={integer:[],numerator:[],denominator:[]};let fractionOperands=0,proper=0,isolated=0;
 for(const g of groups){
  if(g.paren){
   require_(mode!=='practice'||p!==1||g.terms[0].kind==='M','S1-LETTER-FIRST','S1 every original bracket starts with M');
   const positives=count(g.terms,t=>t.n>0n);
   const sign=positives===g.terms.length?0:positives===0?1:2;p_signs.push(sign);
   if(sign===2)mixedFirst.push(g.terms[0].n>0n?1:-1);
  }else outside.push(g.outer>0n?1:-1);
 }
 const integerCap=BigInt(mode==='practice'?INT[si]:EINT[phases.indexOf(p)]);
 const ansCap=BigInt(mode==='practice'?ANS_INT[si]:EANSWER[phases.indexOf(p)]);
 const interCap=BigInt(mode==='practice'?INTER[si]:EINTER[phases.indexOf(p)]);
 for(const t of extent){
  if(t.d===1n){require_(abs(t.n)<=integerCap,'RANGE','integer original outside phase range');frequency.integer.push(Number(abs(t.n)))}
  else{
   require_(mode!=='exam'||p!=='early','FRACTION','early exam forbids fractional originals');
   require_(abs(t.n)<=9n&&t.d<=6n,'RANGE','fraction numerator/denominator outside range');
   frequency.numerator.push(Number(abs(t.n)));frequency.denominator.push(Number(t.d));fractionOperands++;proper+=Number(abs(t.n)<t.d);
   isolated+=Number(count(extent,x=>x.kind===t.kind)<2);
  }
 }
 require_(fractionOperands<=2,'FRACTION-COUNT','at most two fractional originals');
 require_(!fractionOperands||isolated<fractionOperands,'FRACTION-REQUIRED','fraction-containing same-kind calculation is required');
 const answers=[];
 for(const k of ['M','N']){
  const g=extent.filter(t=>t.kind===k),value=g.reduce((a,t)=>plus(a,[t.e,t.d]),[0n,1n]);answers.push(value);
  if(g.some(t=>t.d>1n)){
   const common=g.reduce((d,t)=>lcm(d,t.d),1n);
   require_(common<=12n,'LCM','same-kind least common multiple above 12');
   const scaled=g.map(t=>t.e*(common/t.d));
   require_(scaled.every(n=>abs(n)<=interCap),'SCALED-NUMERATOR','scaled numerator above phase bound');
   require_(abs(scaled.reduce((s,n)=>s+n,0n))<=interCap,'SCALED-SUM','scaled signed sum above phase bound');
  }
  require_(value[1]===1n?abs(value[0])<=ansCap:abs(value[0])<=60n&&value[1]<=12n&&abs(value[0])<=10n*value[1],'ANSWER-RANGE','final integer or reduced fraction above phase limit');
 }
 const [m,n]=answers,ac=answerClass(m,n),fc=fractionAnswer(m,n);
 if(fractionOperands&&fc===0){
  const f=extent.filter(t=>t.d>1n);
  require_(f.length===2&&f[0].kind===f[1].kind&&plus([f[0].e,f[0].d],[f[1].e,f[1].d])[1]===1n,'FRACTION-INTEGER','integer-only answer requires two same-kind fractional terms summing to integer');
 }
 require_(ac!==4||nt>=4,'ZERO-STRUCTURE','whole-zero answer requires at least four terms');
 const eq=(a,b)=>dense(a)&&a.length===2&&a.every(Number.isSafeInteger)&&BigInt(a[0])===b[0]&&BigInt(a[1])===b[1];
 require_(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===q.variable&&eq(q.answer.coefficient,m)&&eq(q.answer.constant,n),'ANSWER','claimed exact answer wrong or unreduced');
 const answerSigns=answers.filter(a=>a[0]!==0n).map(a=>a[0]>0n?1:-1);
 return{id,letter:q.variable,paren:pg,amount:nt,fractionOperands,proper,hasFraction:fractionOperands>0,isolated,p_signs,mixedFirst,outside,answerClass:ac,fractionAnswer:fc,answerSigns,answerPair:answers.map(a=>a.map(Number)),key:keyOf(groups),frequency};
}
function practice(rows,p,check){
 const s=p-1;
 check(same(tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),ID[s]),'P-ID','practice ID quota');
 check(same(tally(rows,r=>r.paren,[1,2,3]),PAREN[s]),'P-PAREN','practice bracket quota');
 check(same(tally(rows,r=>r.amount,[3,4,5,6]),TERMS[s]),'P-TERMS','practice whole term quota');
 check(same(tally(rows.filter(r=>r.hasFraction),r=>r.amount,[3,4,5,6]),FRACTIONS[s]),'P-FRACTIONS','practice whole-term × fractional problem quota');
 check(same(tally(rows,r=>r.letter,letters),LETTER[s]),'P-LETTER','practice letter quota');
 check(same(tally(rows.flatMap(r=>r.p_signs),v=>v,[0,1,2]),SIGNS[s]),'P-SIGNS','practice pre-expansion bracket-sign quota');
 check(same(tally(rows,r=>r.answerClass,[0,1,2,3,4]),ANSWERS[s]),'P-ANSWER','practice exclusive answer structure quota');
 check(same(tally(rows.filter(r=>r.hasFraction),r=>r.fractionAnswer,[0,1,2]),FANS[s]),'P-FANSWER','practice fractional-problem answer quota 20:40:40');
 if(p<=2){
  const rank=id=>[0,1,2].includes(id)?0:[3,4,5].includes(id)?1:id===10?2:id===6?3:[7,8,9].includes(id)?4:99;
  const seq=rows.map(r=>rank(r.id)*2+Number(r.hasFraction));
  check(seq.every((v,i)=>!i||seq[i-1]<=v),'P-ORDER','practice base block ordering and integer before fraction');
 }
}
function exam(rows,p,check){
 const s=phases.indexOf(p);
 check(same(tally(rows,r=>groupId(r.id),[0,1,2,3,4,5,6]),EG[s]),'E-ID-GROUP','exam group quota');
 check(same(tally(rows,r=>r.paren,[1,2,3]),EP[s]),'E-PAREN','exam bracket quota');
 check(same(tally(rows,r=>r.amount,[3,4,5,6]),EN[s]),'E-TERMS','exam term quota');
 check(count(rows,r=>r.hasFraction)===EF[s],'E-FRACTIONS','exam fractional question quota');
 check(rows.every(r=>!r.hasFraction||(r.amount===4&&r.paren===2)),'E-FPLACEMENT','exam fractional question must have four terms, two brackets');
 check(rows.every(r=>r.letter==='x'),'E-LETTER','exam x only');
 check(rows.every((r,i)=>!i||rows[i-1].paren<=r.paren),'E-ORDER','exam bracket count ascending order');
}
function metrics(rows,mode,p,previous){
 const frac=sum(rows.map(r=>r.fractionOperands)),proper=sum(rows.map(r=>r.proper)),goal=mode==='practice'?GOAL_PROPER[p-1]:null;
 const freqOf=rs=>{
  const out={};let weighted=0,normalized=0;
  for(const [k,w] of [['integer',1],['numerator',1],['denominator',2]]){
   const nums=rs.flatMap(q=>q.frequency[k]),counts={};for(const n of nums)counts[n]=(counts[n]||0)+1;const ss=sum(Object.values(counts).map(n=>n*n)),normal=nums.length?ss/nums.length:0;out[k]={counts,count:nums.length,squaredSum:ss,normalized:normal};weighted+=w*ss;normalized+=w*normal;
  }
  return{axes:out,weighted,weightedNormalized:normalized};
 };
 const imbalance=x=>Math.abs(sum(x));
 const streak=a=>{let last='',current=0,max=0,adjacent=0;for(const x of a){if(x===last){current++;adjacent++}else{current=1;last=x}max=Math.max(max,current)}return{max,adjacent}};
 const prevKeys=new Set(previous.map(r=>r.key)),frequency=freqOf(rows);
 const cumulative=mode==='practice'?freqOf([...previous,...rows]):null;
 return{fractionOperands:frac,properOperands:proper,properPercent:frac?100*proper/frac:null,properGoal:goal,properDeviation:frac&&goal!==null?100*proper/frac-goal:null,properNearest:frac&&goal!==null?Math.abs(100*proper-goal*frac)<=50:null,frequency,cumulativeFrequency:cumulative,previousOverlap:count(rows,r=>prevKeys.has(r.key)),mixedFirstImbalance:imbalance(rows.flatMap(r=>r.mixedFirst)),outsideSignImbalance:imbalance(rows.flatMap(r=>r.outside)),answerSignImbalance:imbalance(rows.flatMap(r=>r.answerSigns)),idStreak:streak(rows.map(r=>String(r.id))),answerStreak:streak(rows.map(r=>JSON.stringify(r.answerPair)))};
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  const mode=r?.mode,p=r?.phase;
  require_(record(r)&&r.material==='122103'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request identity or seed');
  require_(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&phases.includes(p),'ENVELOPE','mode or phase');
  const n=mode==='practice'?100:p==='early'?8:6;
  require_(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','request history count');
  require_(mode!=='practice'||r.seed===['mathlab','122103',1,p,'practice'].join(':'),'SEED','canonical product practice seed required');
  require_(record(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122103-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate envelope');
  require_(shape(set.plan,['drawIds','fractionCount'])&&dense(set.plan.drawIds)&&Number.isSafeInteger(set.plan.fractionCount),'PLAN','candidate plan shape');
  if(mode==='practice')require_(set.plan.drawIds.length===0&&set.plan.fractionCount===sum(FRACTIONS[p-1]),'PLAN','practice plan quota');
  else{
   const eg=EG[phases.indexOf(p)],expected=eg.flatMap((c,i)=>Array(c).fill(i));
   require_(set.plan.drawIds.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=12)&&same(set.plan.drawIds.map(groupId),expected)&&set.plan.fractionCount===EF[phases.indexOf(p)],'PLAN','exam draw sequence and fraction quota');
  }
  const parse=(qs,offset,ph)=>{const rows=qs.map((q,i)=>{try{return readQ(q,offset+i+1,mode,ph)}catch(e){check(false,e.code||'QUESTION',String(offset+i+1)+': '+e.message);return null}});return rows.includes(null)?null:rows};
  const keys=new Set(),old=[],curr=parse(set.questions,mode==='practice'?(p-1)*100:0,p);
  const dedup=(rows,h,code)=>{for(const x of rows){check(!h.has(x.key),code,'duplicate mathematical boundary key; no unproved reuse');h.add(x.key)}};
  if(mode==='practice'){
   for(let s=1;s<p;s++){const a=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);if(a){practice(a,s,check);dedup(a,keys,'P-DUP');old.push(...a)}}
   if(curr){practice(curr,p,check);dedup(curr,keys,'P-DUP')}
  }else{
   if(r.previous.length){const a=parse(r.previous,0,p);if(a){exam(a,p,check);dedup(a,keys,'E-HISTORY-DUP');old.push(...a)}}
   if(curr){exam(curr,p,check);dedup(curr,new Set(),'E-DUP');check(same(set.plan.drawIds.slice().sort((a,b)=>a-b),curr.map(r=>r.id).sort((a,b)=>a-b)),'PLAN-DRAW','declared draw IDs differ from original AST')}
  }
  if(curr)check(count(curr,r=>r.hasFraction)===set.plan.fractionCount,'PLAN-FRACTIONS','declared fraction count differs from original AST');
  return{ok:errors.length===0,errors,metrics:curr?metrics(curr,mode,p,old):{}};
 }catch(e){check(false,e.code||'ENVELOPE',e.message);return{ok:false,errors}}
}
return Object.freeze({readOne:readQ,allowed:(id,st)=>ID[st-1][id]>0});
}

function make122201Validator(){
'use strict';
const ID=[[10,10,10,10,10,10,15,15,10],[10,12,8,10,12,8,15,16,9],[7,11,7,7,11,7,16,23,11],[6,12,7,6,12,7,13,26,11],[4,10,6,4,10,6,12,35,13]];
const PAIR=[[15,15,5,10,25,0,25,0,5],[18,14,3,10,28,2,17,3,5],[16,11,3,10,32,3,14,7,4],[14,8,3,10,36,4,11,11,3],[11,7,2,12,38,5,7,15,3]];
const S1=[[5,3,2],[4,6,0],[8,0,2],[5,3,2],[4,6,0],[8,0,2],[5,9,1],[2,13,0],[9,0,1]];
const SIGN=[[25,25,25,25],[20,25,25,30],[15,25,25,35],[10,25,25,40],[10,25,25,40]],LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const EOPS=[[2,2,4],[1,2,3],[1,1,4]],ECT=[[3,3,2],[2,3,1],[1,4,1]],EOT=[[4,3,1],[2,3,1],[2,3,1]],ESIGN=[[2,2,2,2],[1,1,2,2],[0,1,2,3]],EMIX=[0,1,1];
const LIMIT_INT=[9,19,29,39,49],MUL=[9,9,9,19,19],FRAC=[9,9,19,29,39],DEC=[9,14,19,24,29],OUT_INT=[29,39,49,69,99],OUT_ND=[19,29,39,49,59],OUT_D=[499,999,1499,1999,2499];
const L=['x','a','y','b'],P=['early','middle','late'],T=['I','F','D'];
const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;},rat=(n,d)=>{if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return[n/g,d/g]},sum=a=>a.reduce((x,y)=>x+y,0),eq=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),shape=(x,k)=>obj(x)&&Object.keys(x).length===k.length&&k.every(y=>own(x,y)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean),tally=(rs,f,n)=>Array.from({length:n},(_,i)=>rs.filter(r=>f(r)===i).length);
function need(ok,code,msg){if(!ok)throw Object.assign(Error(msg),{code});}
function integer(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','nonzero canonical numeric digit');return BigInt(x.digits)}
function signNode(x){let sign=1n,wrapped=false;if(x?.kind==='group'){need(shape(x,['kind','child']),'FORM','group');x=x.child;wrapped=true}if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','FORM','only unary negative in original');sign=-1n;x=x.child;}need(!wrapped||sign===-1n,'FORM','unneeded positive group');return{x,sign,wrapped};}
function scalar(x){let n,d,type,raw; if(x?.kind==='fraction'){need(shape(x,['kind','numerator','denominator']),'FORM','fraction shape');n=integer(x.numerator);d=integer(x.denominator);need(d>=2n&&d<=9n&&gcd(n,d)===1n,'FRACTION','reduced noninteger positive denominator');type=1;raw=n}
else if(x?.kind==='decimal'){need(shape(x,['kind','whole','fractional'])&&/^[0-2]$/.test(x.whole)&&/^[1-9]$/.test(x.fractional),'DECIMAL','one nonzero decimal place');raw=BigInt(x.whole)*10n+BigInt(x.fractional);[n,d]=rat(raw,10n);type=2}
else{n=integer(x);d=1n;type=0;raw=n}return{n,d,type,raw}}
function readSide(node,v){const a=signNode(node);let x=a.x;const variable=q=>shape(q,['kind','name'])&&q.kind==='variable'&&q.name===v;
if(variable(x))return{n:a.sign,d:1n,type:0,raw:1n,monomial:true,wrapped:a.wrapped}
if(x?.kind==='binary'){need(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&variable(x.right),'FORM','single monomial coefficient before same letter'); const b=signNode(x.left);need(!(a.sign<0n&&b.sign<0n)&&!b.wrapped,'FORM','source sign');const c=scalar(b.x);need(c.n!==c.d,'COEFF-ONE','coefficient one must omit 1');return{...c,n:c.n*a.sign*b.sign,monomial:true,wrapped:a.wrapped}}
const c=scalar(x);return{...c,n:c.n*a.sign,monomial:false,wrapped:a.wrapped}}
function read(q,i,st,exam){
 need(obj(q)&&q.type==='linear'&&q.number===i&&L.includes(q.variable)&&typeof q.id==='string'&&/^[0-8]$/.test(q.id)&&shape(q.attrs,[]),'QUESTION','question number/id/type/variable/attrs');
 const x=q.expression;need(obj(x)&&x.kind==='binary'&&['*','/'].includes(x.op)&&(x.op==='*'?(shape(x,['kind','op','left','right'])||shape(x,['kind','op','left','right','multiplicationStyle'])&&x.multiplicationStyle==='explicit'):shape(x,['kind','op','left','right'])),'FORM','two explicit operands');
 const l=readSide(x.left,q.variable),r=readSide(x.right,q.variable);need(l.monomial!==r.monomial&&(x.op==='*'||l.monomial),'FORM','monomial times number or monomial divided by number');
 const c=l.monomial?l:r,o=l.monomial?r:l,op=x.op==='/'?2:l.monomial?0:1,id=op*3+c.type;
 need(String(id)===q.id,'ID','raw coefficient type and position do not match id');
 const s=st-1,mix=(c.type===1&&o.type===2)||(c.type===2&&o.type===1);
 need(st>1||!mix,'MIX','S1 mixed fractions/decimals prohibited');
 need(st===1||c.n!==c.d&&c.n!==-c.d,'COEFF-ONE','source ±1 only S1');need(o.n!==o.d&&o.n!==-o.d,'PARTNER-ONE','partner ±1 prohibited');
 function check(a,isC){need(a.raw<=BigInt(a.type===0?(isC?LIMIT_INT[s]:op===2?9:MUL[s]):a.type===1?FRAC[s]:DEC[s]),'RANGE','raw number bound');}
 check(c,true);check(o,false);
 need(L.indexOf(q.variable)<(st===1?1:st===2?2:4),'LETTER','stage letter range');
 const n=c.n*(op===2?o.d:o.n),d=c.d*(op===2?o.n:o.d),[an,ad]=rat(n,d);
 if(op!==2)need(!(c.raw>=10n&&o.raw>=10n),'TWO-DIGIT','raw multiplication both two digits');
 if(c.type===1||o.type===1){const a=abs(c.n),b=op===2?o.d:abs(o.n),z=c.d,w=op===2?abs(o.n):o.d;need(!(a>=10n&&b>=10n)&&!(z>=10n&&w>=10n),'TWO-DIGIT','rational product two-digit factors')}
 let answerType;if(ad===1n){answerType='I';need(abs(an)<=BigInt(OUT_INT[s]),'ANSWER-RANGE','integer result bound')}
 else if(c.type===1||o.type===1||c.type===0&&o.type===0){answerType='F'}
 else{let rest=ad;while(rest%2n===0n)rest/=2n;while(rest%5n===0n)rest/=5n;
 if(rest===1n){answerType='D';need(100n%ad===0n&&abs(an)*100n/ad<=BigInt(OUT_D[s]),'ANSWER-RANGE','finite decimal precision/value')}else answerType='F'}
 if(answerType==='F')need(abs(an)<=BigInt(OUT_ND[s])&&ad<=BigInt(OUT_ND[s]),'ANSWER-RANGE','reduced answer bounds');
 const ar=q.answer;need(shape(ar,['variable','coefficient','constant'])&&ar.variable===q.variable&&dense(ar.coefficient)&&ar.coefficient.length===2&&ar.coefficient.every(Number.isSafeInteger)&&BigInt(ar.coefficient[0])===an&&BigInt(ar.coefficient[1])===ad&&dense(ar.constant)&&eq(ar.constant,[0,1]),'ANSWER','claimed exact coefficient and zero constant');
 const pairs=[[Number(c.n),Number(c.d)],[Number(o.n),Number(o.d)]],key=JSON.stringify(op===2?['Q',...pairs]:['M',...pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1])]);
 const fractions=[c,o].filter(a=>a.type===1),reduction=fractions.length>0&&gcd(n,d)>1n;
 return{id,c:c.type,o:o.type,op,letter:L.indexOf(q.variable),sign:(c.n<0n?2:0)+(o.n<0n?1:0),mix:Number(mix),frac:fractions.length,proper:fractions.filter(a=>abs(a.n)<a.d).length,reduction:Number(reduction),key,positive:Number(an>0n),answer:[Number(an),Number(ad)],raw:[c,o]};
}
function order(rows,st,check){const s=st-1;
 check(eq(tally(rows,x=>x.id,9),ID[s]),'P-ID','fixed ID distribution');
 check(eq(tally(rows,x=>x.c*3+x.o,9),PAIR[s]),'P-PAIR','coefficient/partner matrix');
 check(eq(tally(rows,x=>x.sign,4),SIGN[s]),'P-SIGN','fixed signs');
 check(eq(tally(rows,x=>x.letter,4),LETTER[s]),'P-LETTER','fixed letters');
 if(st===1){for(let id=0;id<9;id++)check(eq(tally(rows.filter(x=>x.id===id),x=>x.o,3),S1[id]),'P-S1-MATRIX','ID × partner S1');
 const rank=x=>(x.op===2?9:0)+x.c*3+x.o;check(rows.every((x,i)=>!i||rank(rows[i-1])<=rank(x)),'P-ORDER','fixed S1 subblocks');}
 if(st===2)check(rows.slice(0,60).every(x=>x.op!==2)&&rows.slice(60).every(x=>x.op===2),'P-ORDER','S2 multiplication first');
}
function exam(rows,ph,check){const s=P.indexOf(ph);
 check(eq(tally(rows,x=>x.op,3),EOPS[s]),'E-OP','exam operation quota');check(eq(tally(rows,x=>x.c,3),ECT[s]),'E-COEFF','coefficient quota');check(eq(tally(rows,x=>x.o,3),EOT[s]),'E-PARTNER','partner quota');check(eq(tally(rows,x=>x.sign,4),ESIGN[s]),'E-SIGN','sign quota');check(sum(rows.map(x=>x.mix))===EMIX[s],'E-MIX','mixed quota');if(s===0)check(rows.slice(0,4).every(x=>x.op!==2)&&rows.slice(4).every(x=>x.op===2),'E-ORDER','early multiplication first');
}
function validate(r,set){const errors=[],check=(b,code,detail)=>{if(!b)errors.push({code,detail})};try{
 const mode=r?.mode,p=r?.phase;need(obj(r)&&r.material==='122201'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request');need(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&P.includes(p),'ENVELOPE','mode phase');
 const n=mode==='practice'?100:p==='early'?8:6,st=mode==='practice'?p:[1,3,5][P.indexOf(p)];need(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','history count');
 need(mode!=='practice'||r.seed===['mathlab','122201',1,p,'practice'].join(':'),'SEED','canonical practice seed required');
 need(obj(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122201-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate');
 need(shape(set.plan,['properCount','reduceCount','fractionCount','fractionProblems'])&&Object.values(set.plan).every(Number.isSafeInteger),'PLAN','candidate plan counters');
 const parse=(qs,offset,s)=>qs.map((q,i)=>read(q,i+offset+1,s,mode==='exam')),rows=parse(set.questions,mode==='practice'?(p-1)*100:0,st),old=[];
 let hist=new Set();const unique=(rs,h,code)=>{for(const a of rs){check(!h.has(a.key),code,'duplicate signed mathematical key');h.add(a.key)}};
 if(mode==='practice'){for(let s=1;s<p;s++){const pr=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);order(pr,s,check);unique(pr,hist,'P-DUP');old.push(...pr)}order(rows,p,check);unique(rows,hist,'P-DUP')}
 else{if(r.previous.length){const pr=parse(r.previous,0,st);exam(pr,p,check);unique(pr,hist,'E-HISTORY-DUP');old.push(...pr)}exam(rows,p,check);unique(rows,new Set(),'E-DUP')}
 const properCount=sum(rows.map(x=>x.proper)),reduceCount=sum(rows.map(x=>x.reduction)),fractionCount=sum(rows.map(x=>x.frac)),fractionProblems=rows.filter(x=>x.frac>0).length;
 check(eq([set.plan.properCount,set.plan.reduceCount,set.plan.fractionCount,set.plan.fractionProblems],[properCount,reduceCount,fractionCount,fractionProblems]),'PLAN','counters differ from raw');
 check(sum(rows.map(x=>x.positive))===n/2,'ANSWER-SIGN','sign distribution');
 const prev=new Set(old.map(x=>x.key)),overlap=rows.filter(x=>prev.has(x.key)).length;
 const goalP=mode==='practice'?[70,60,50,40,30][p-1]:p==='middle'?50:null,goalR=mode==='practice'?[60,70,80,85,90][p-1]:[60,80,90][P.indexOf(p)];
 const freq={integer:{},numerator:{},denominator:{},decimal:{},answer:{}},bump=(m,k)=>m[k]=(m[k]||0)+1;for(const x of rows){for(const a of x.raw){if(a.type===0)bump(freq.integer,''+abs(a.n));if(a.type===1){bump(freq.numerator,''+abs(a.n));bump(freq.denominator,''+a.d)}if(a.type===2)bump(freq.decimal,''+a.raw)}bump(freq.answer,x.answer.join('/'))}
 return{ok:errors.length===0,errors,metrics:{properCount,reduceCount,fractionCount,fractionProblems,properGoal:goalP,reductionGoal:goalR,properDeviation:goalP==null?null:properCount*100/fractionCount-goalP,reductionDeviation:reduceCount*100/fractionProblems-goalR,previousOverlap:overlap,frequency:Object.fromEntries(Object.entries(freq).map(([k,counts])=>[k,{counts,squaredSum:sum(Object.values(counts).map(v=>v*v))}]))}};
 }catch(e){errors.push({code:e.code||'QUESTION',detail:String(e.message)});return{ok:false,errors}}
}
return Object.freeze({readOne:read,allowed:(id,st,row)=>st===1?S1[id][row.o]>0:PAIR[st-1][row.c*3+row.o]>0});
}

function make122202Validator(){
'use strict';
const phaseNames=['early','middle','late'],letters=['x','a','y','b'];
const practiceLimits=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9]];
const examLimits=[[5,9,9,45,9,5],[9,12,12,81,12,9],[9,16,20,99,20,9]];
const multCounts=[[4,4,4,4],[3,4,4,4],[3,3,4,4],[3,3,3,4],[2,3,3,4]];
const divCounts=[[4,4,4,4],[4,4,5,5],[4,5,5,6],[4,5,6,7],[5,6,6,7]];
const formEach=[[10,2,2,2],[10,3,3,2],[10,3,3,4],[9,4,4,5],[8,5,5,6]];
const proper=[11,12,14,14,13],frac=[16,20,28,36,44],reduceGoals=[6,10,17,25,35],letterCounts=[[100,0,0,0],[70,30,0,0],[50,30,20,0],[40,30,20,10],[25,25,25,25]],firstCounts=[82,70,60,50,50];
const blocks=[null,[[12,7,1],[12,7,1],[12,7,1],[12,7,1],[12,8,0]],[[11,8,1],[11,8,1],[11,8,1],[11,8,1],[12,8,0]],[[10,9,1],[10,9,1],[10,9,1],[10,9,1],[12,8,0]],[[10,9,1],[10,9,1],[9,10,1],[9,10,1],[10,10,0]]];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>obj(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean),eq=(x,y)=>x.length===y.length&&x.every((v,i)=>v===y[i]),sum=a=>a.reduce((x,y)=>x+y,0),counts=(a,f,n)=>Array.from({length:n},(_,i)=>a.filter(x=>f(x)===i).length),abs=x=>x<0n?-x:x,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a},reduce=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]};
function need(ok,code,msg){if(!ok)throw Object.assign(Error(msg),{code})}
function digit(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'RAW-INTEGER','nonzero integer source');return BigInt(x.digits)}
function negative(x){if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','RAW-SIGN','only unary minus');return [x.child,-1n]}return[x,1n]}
function scalar(a){if(a?.kind==='group'){need(shape(a,['kind','child']),'RAW-GROUP','scalar group');a=a.child;need(a?.kind==='unary','RAW-GROUP','unnecessary scalar group')}const[x,s]=negative(a);return s*digit(x)}
function term(a,v){
 const[x,s]=negative(a),isVar=q=>shape(q,['kind','name'])&&q.kind==='variable'&&q.name===v;
 if(isVar(x))return ['M',s];
 if(x?.kind==='binary'){need(shape(x,['kind','op','multiplicationStyle','left','right'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&isVar(x.right),'RAW-MONOMIAL','coefficient then single letter');const c=scalar(x.left);need(abs(c)>1n&&!(s<0n&&c<0n),'RAW-MONOMIAL','omit coefficient one, no double sign');return['M',s*c]}
 return ['N',s*digit(x)]
}
function group(x,v){
 need(shape(x,['kind','child'])&&x.kind==='group','RAW-GROUP','one two-term group');const t=x.child;
 need(shape(t,['kind','op','left','right'])&&t.kind==='binary'&&['+','-'].includes(t.op),'RAW-GROUP','two-term plus/minus');
 const l=term(t.left,v),r=term(t.right,v);need(l[0]!==r[0],'RAW-GROUP','exactly one M and N');
 // A signed right raw term is unnecessary in source formula, but preserve its exact effective sign if present.
 const rv=r[1]*(t.op==='-'?-1n:1n);return l[0]==='M'?{a:l[1],b:rv,first:0}:{a:rv,b:l[1],first:1}
}
function classify(q,num,limits){
 need(obj(q)&&q.type==='linear'&&q.number===num&&letters.includes(q.variable)&&typeof q.id==='string'&&/^(?:[0-9]|1[0-9]|2[0-7])$/.test(q.id),'QUESTION','question envelope');
 const x=q.expression;let k,c,g;
 if(x?.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','RAW-FORM','negative group');k=-1n;c=6;g=group(x.child,q.variable)}
 else{
  need(obj(x)&&x.kind==='binary'&&['*','/'].includes(x.op)&&(shape(x,['kind','op','left','right'])||(x.op==='*'&&shape(x,['kind','op','left','right','multiplicationStyle'])&&['explicit','implicit'].includes(x.multiplicationStyle))),'RAW-FORM','source operation');
  if(x.op==='/'){g=group(x.left,q.variable);k=scalar(x.right);c=k>0n?4:5}
  else {let leftGroup=x.left?.kind==='group'&&x.left.child?.kind==='binary';if(leftGroup){g=group(x.left,q.variable);k=scalar(x.right);c=k>0n?2:3}else{g=group(x.right,q.variable);k=scalar(x.left);c=k>0n?0:1}}
 }
 const {a,b,first}=g,sg=(a<0n?2:0)+(b<0n?1:0),id=c*4+sg,op=c<4?0:c<6?1:2;
 need(String(id)===q.id,'ID','signed raw classification disagrees');
 need((c===6?k===-1n:abs(k)>=2n&&abs(k)<=BigInt(limits[0]))&&abs(a)<=BigInt(limits[1])&&abs(b)<=BigInt(limits[2]),'RAW-RANGE','outer/inner bounds');
 const aa=op===1?reduce(a,k):reduce(a*k),bb=op===1?reduce(b,k):reduce(b*k),answers=[aa,bb];
 for(const[n,d]of answers)need(d===1n?abs(n)<=BigInt(limits[3]):abs(n)<=BigInt(limits[4])&&d<=BigInt(limits[5]),'ANSWER-RANGE','reduced result limits');
 const ar=q.answer,exact=(x,y)=>dense(x)&&x.length===2&&x.every(Number.isSafeInteger)&&BigInt(x[0])===y[0]&&BigInt(x[1])===y[1];
 need(shape(ar,['variable','coefficient','constant'])&&ar.variable===q.variable&&exact(ar.coefficient,aa)&&exact(ar.constant,bb),'ANSWER','independent rational answer');
 const fractionCount=answers.filter(z=>z[1]>1n).length,properCount=answers.filter(z=>z[1]>1n&&abs(z[0])<z[1]).length,reductionCount=op===1?Number(aa[1]>1n&&gcd(a,k)>1n)+Number(bb[1]>1n&&gcd(b,k)>1n):0;
 const answerForm=Number(aa[1]>1n)+2*Number(bb[1]>1n),key=JSON.stringify([['M','D','N'][op],Number(k),Number(a),Number(b)]);
 const row={id,category:c,op,sg,letter:letters.indexOf(q.variable),first,answerForm,properCount,reductionCount,fractionCount,key,outer:Number(k),coefficient:Number(a),constant:Number(b)};
 checkAttrs(q.attrs,row);
 return row;
}
// Attribute and plan schemas are checked separately from the independent mathematical decisions.
function checkAttrs(attrs,r){need(shape(attrs,[]),'ATTR','empty material-specific attrs')}
function checkPlan(plan,rows){need(shape(plan,['properCount','reduceCount','fractionCount'])&&Object.values(plan).every(Number.isSafeInteger)&&plan.properCount===sum(rows.map(x=>x.properCount))&&plan.reduceCount===sum(rows.map(x=>x.reductionCount))&&plan.fractionCount===sum(rows.map(x=>x.fractionCount)),'PLAN','independently recomputed noninteger fraction counts')}
function checkPractice(rows,s,check){
 const i=s-1,expected=[...Array.from({length:4},()=>multCounts[i]).flat(),...Array.from({length:2},()=>divCounts[i]).flat(),1,1,1,1];
 check(eq(counts(rows,x=>x.id,28),expected),'P-ID','stage 28-ID quotas');
 check(eq(counts(rows,x=>x.letter,4),letterCounts[i]),'P-LETTER','letters');
 check(rows.filter(x=>x.first===0).length===firstCounts[i],'P-FIRST','inner order quota');
 for(let c=4;c<=5;c++)check(eq(counts(rows.filter(x=>x.category===c),x=>x.answerForm,4),formEach[i]),'P-DIV-FORM','division format by divisor sign');
 check(sum(rows.map(x=>x.properCount))===proper[i]&&sum(rows.map(x=>x.fractionCount))===frac[i],'P-FRACTION','proper/improper counts');
 if(s===1){
  for(let c=0;c<6;c++){const block=rows.slice(c*10,c*10+10);check(block.every(x=>x.category===c)&&eq(counts(block.slice(0,6),x=>x.sg,4),[3,3,0,0])&&eq(counts(block.slice(6),x=>x.sg,4),[0,0,2,2]),'P-S1-BLOCK','S1 classification and sign order')}
  check(eq(counts(rows.slice(60,64),x=>x.id-24,4),[1,1,1,1])&&rows.slice(0,64).every(x=>x.first===0),'P-S1-BLOCK','negative group and first item');
  for(let j=64;j<100;j+=12)check(eq(counts(rows.slice(j,j+12),x=>x.category,7),[2,2,2,2,2,2,0]),'P-S1-MIX','mixed twelve');
  for(let c=4;c<=5;c++){check(eq(counts(rows.slice(0,60).filter(x=>x.category===c),x=>x.answerForm,4),[7,1,1,1]),'P-S1-DIV','basic forms');check(eq(counts(rows.slice(64).filter(x=>x.category===c),x=>x.answerForm,4),[3,1,1,1]),'P-S1-DIV','mixed forms')}
 }else{
  const got=Array.from({length:5},(_,j)=>counts(rows.slice(j*20,j*20+20),x=>x.op,3).join(',')).sort();
  check(eq(got,blocks[i].map(x=>x.join(',')).sort()),'P-BLOCK','20-question operation multi-set');
 }
}
function checkExam(rows,p,check){
 const n=phaseNames.indexOf(p),m=[5,3,2][n],d=[2,2,3][n],cd=counts(rows,x=>x.category,7),forms=counts(rows.filter(x=>x.op===1),x=>x.answerForm,4);
 check(rows.slice(0,m).every(x=>x.op===0)&&rows[m]?.op===2&&rows.slice(m+1).length===d&&rows.slice(m+1).every(x=>x.op===1),'E-ORDER','M→N→Q');
 check(new Set(rows.map(x=>x.id)).size===rows.length,'E-ID','unique IDs');
 const mult=cd.slice(0,4);
 check(n===0?eq(mult,[1,2,1,1])||eq(mult,[1,1,1,2]):n===1?mult.every(x=>x===0||x===1)&&sum(mult)===3:eq(mult,[1,0,0,1])||eq(mult,[0,1,1,0]),'E-MULT','allowed classification allocation');
 check(cd[4]===1&&cd[5]===(n===2?2:1)&&cd[6]===1,'E-DIV','divisor sign and negative group');
 check(counts(rows,x=>x.sg,4).every(x=>x>0)&&rows.filter(x=>x.coefficient<0).length>=[4,3,3][n]&&rows.filter(x=>x.constant<0).length>=[4,3,3][n],'E-SIGN','four signs, minimum negatives');
 check(rows.every(x=>x.letter===0)&&rows.filter(x=>x.first===0).length===[6,4,3][n]&&rows.some(x=>x.op===0&&x.first===1)&&rows.some(x=>x.op===1&&x.first===1)&&(n===2||rows[m].first===0),'E-FIRST','letters and inner order');
 check(n===0?forms[0]===1&&forms[1]+forms[2]===1&&forms[3]===0:n===1?forms[0]===0&&forms[1]+forms[2]===1&&forms[3]===1:eq(forms,[0,1,1,1]),'E-FORM','exact division fractions');
 const fc=sum(rows.map(x=>x.fractionCount)),pc=sum(rows.map(x=>x.properCount)),rc=sum(rows.map(x=>x.reductionCount));
 check(fc===[1,3,4][n]&&(n===0||pc===1)&&rc>=[0,2,3][n],'E-FRACTION','proper and necessary reduction');
 check(n===0||[4,5].every(c=>rows.some(x=>x.category===c&&x.fractionCount>0)),'E-DIV-SIGN','both divisor signs fractional');
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  need(obj(r)&&r.material==='122202'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request');
  const {mode,phase:p}=r,practice=mode==='practice',i=practice?p-1:phaseNames.indexOf(p);
  need(practice?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&i>=0,'ENVELOPE','mode/phase');
  const n=practice?100:i===0?8:6;
  need(r.count===n&&dense(r.previous)&&(practice?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','history size');
  need(!practice||r.seed===['mathlab','122202',1,p,'practice'].join(':'),'SEED','canonical practice seed');
  need(obj(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122202-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate');
  const rows=set.questions.map((q,j)=>classify(q,j+1+(practice?100*i:0),(practice?practiceLimits:examLimits)[i]));
  const old=[],uniq=(a,code)=>{check(new Set(a.map(x=>x.key)).size===a.length,code,'mathematical duplicate in same set')};
  if(practice){for(let j=0;j<i;j++){const prior=r.previous.slice(j*100,j*100+100).map((q,k)=>classify(q,j*100+k+1,practiceLimits[j]));checkPractice(prior,j+1,check);uniq(prior,'P-HISTORY-DUP');old.push(...prior)}checkPractice(rows,p,check);uniq(rows,'P-DUP')}
  else{if(r.previous.length){const prior=r.previous.map((q,j)=>classify(q,j+1,examLimits[i]));checkExam(prior,p,check);uniq(prior,'E-HISTORY-DUP');old.push(...prior)}checkExam(rows,p,check);uniq(rows,'E-DUP')}
  checkPlan(set.plan,rows);
  const properCount=sum(rows.map(x=>x.properCount)),reductionCount=sum(rows.map(x=>x.reductionCount)),fractionCount=sum(rows.map(x=>x.fractionCount));
  const oldKeys=new Set(old.map(x=>x.key)),freq={outer:{},coefficient:{},constant:{}};
  for(const row of rows)for(const k of Object.keys(freq)){if(k==='outer'&&row.op===2)continue;const key=Math.abs(row[k]);freq[k][key]=(freq[k][key]||0)+1}
  const metrics={properCount,reductionCount,fractionCount,previousOverlap:rows.filter(x=>oldKeys.has(x.key)).length,reduceGoal:practice?reduceGoals[i]:null,properGoal:practice?proper[i]:i===0?.7:1,frequency:Object.fromEntries(Object.entries(freq).map(([k,c])=>[k,{counts:c,squaredSum:sum(Object.values(c).map(x=>x*x))}]))};
  return{ok:errors.length===0,errors,metrics};
 }catch(e){errors.push({code:e.code||'QUESTION',detail:String(e.message)});return{ok:false,errors}}
}
return Object.freeze({readOne:classify,allowed:(id,st)=>true});
}
/* Independent 122301 validator. Exact raw AST checking, no generation or
 * source generation dependencies. The source readers are from frozen previous
 * independent validators, excluding source set quotas. */
function make122301Validator(canonicalQuestions,sourceFiveReader) {
'use strict';
const ID=[[14,14,14,14,12,12,6,6,4,4],[8,10,10,8,12,12,11,11,9,9],[4,6,6,4,10,10,15,15,14,16],[2,3,3,2,5,5,18,18,20,24],[0,0,0,0,0,0,20,20,25,35]];
const caps=[[3,2,2],[3,2,2],[4,2,3],[5,3,3],[5,3,3]], max=[9,9,12,15,20], out=[5,9,9,9,9], limits=[[5,9,9,45,9,5],[9,9,12,81,12,9],[9,12,16,99,16,9],[9,16,20,99,20,9],[9,20,24,99,24,9]];
const readers=[make122101Validator(),make122102Validator(),make122103Validator(),make122201Validator(),make122202Validator(),sourceFiveReader||{readOne:readFive,allowed:(id,st)=>st===1?id<=5:st===2?id>=6:id<=13}];
const own=(a,k)=>Object.prototype.hasOwnProperty.call(a,k),obj=a=>!!a&&typeof a==='object'&&!Array.isArray(a),shape=(a,k)=>obj(a)&&Object.keys(a).length===k.length&&k.every(x=>own(a,x)),arr=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
const letters=['x','a','y','b'],abs=n=>n<0n?-n:n,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y)[x,y]=[y,x%y];return x},lcm=(x,y)=>x/gcd(x,y)*y,rat=(n,d=1n)=>{need(d!==0n,'zero denominator');if(d<0n){n=-n;d=-d}const g=gcd(n,d);return[n/g,d/g]},sum=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),neg=a=>[-a[0],a[1]],zero=a=>a[0]===0n,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function need(ok,msg){if(!ok)throw Error(msg)}
const plus=(a,b)=>[sum(a[0],b[0]),sum(a[1],b[1])],scale=(a,b)=>[mul(a[0],b),mul(a[1],b)],vzero=()=>[0n,1n],scalar=a=>[vzero(),a],bin=(x,op)=>x?.kind==='binary'&&x.op===op,isadd=x=>bin(x,'+')||bin(x,'-');
function integer(x){need(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'nonzero original integer');return BigInt(x.digits)}
// Validate input AST exact arithmetic and guard node depth/extra keys.
function evalAst(x,v,depth=0) {
 need(obj(x)&&depth<20,'malformed or excessive AST depth');
 const rec=y=>evalAst(y,v,depth+1);
 if(x.kind==='integer')return scalar([integer(x),1n]);
 if(x.kind==='decimal'){need(shape(x,['kind','whole','fractional'])&&typeof x.whole==='string'&&typeof x.fractional==='string'&&/^[0-2]$/.test(x.whole)&&/^[1-9]$/.test(x.fractional),'raw decimal');return scalar(rat(BigInt(x.whole)*10n+BigInt(x.fractional),10n))}
 if(x.kind==='variable'){need(shape(x,['kind','name'])&&x.name===v,'inconsistent letter');return[[1n,1n],vzero()]}
 if(x.kind==='group'){need(shape(x,['kind','child']),'group shape');return rec(x.child)}
 if(x.kind==='unary'){need(shape(x,['kind','op','child'])&&x.op==='-','unary sign');return scale(rec(x.child),[-1n,1n])}
 if(x.kind==='fraction'){need(shape(x,['kind','numerator','denominator']),'fraction shape');const d=integer(x.denominator);need(d>=2n,'fraction denominator');return scale(rec(x.numerator),[1n,d])}
 need(x.kind==='binary'&&['+','-','*','/'].includes(x.op)&&(shape(x,['kind','op','left','right'])||x.op==='*'&&shape(x,['kind','op','left','right','multiplicationStyle'])&&['implicit','explicit'].includes(x.multiplicationStyle)),'binary operator shape');
 const a=rec(x.left),b=rec(x.right);
 if(x.op==='+')return plus(a,b);
 if(x.op==='-')return plus(a,scale(b,[-1n,1n]));
 if(x.op==='*'){need(zero(a[0])||zero(b[0]),'nonlinear multiplication');return zero(a[0])?scale(b,a[1]):scale(a,b[1])}
 need(zero(b[0])&&!zero(b[1]),'division by expression or zero');return scale(a,rat(b[1][1],b[1][0]))
}
function flatten(x){const a=[];let n=x;while(isadd(n)){a.unshift({op:n.op,node:n.right});n=n.left}a.unshift({op:'+',node:n});return a}
function unwrap(x){if(x?.kind==='group')x=x.child;let s=1n;if(x?.kind==='unary'){s=-1n;x=x.child}return[x,s]}
function simple(x,v){const [a,s]=unwrap(x);if(a?.kind==='variable'&&a.name===v)return {k:'M',n:s};
 if(a?.kind==='integer')return{k:'N',n:s*integer(a)};
 if(bin(a,'*')&&a.multiplicationStyle==='implicit'&&a.right?.kind==='variable'&&a.right.name===v){const [c,z]=unwrap(a.left);need(abs(integer(c))>1n,'explicit coefficient ±1');return{k:'M',n:s*z*integer(c)}}
 throw Error('expected integer monomial or constant')
}
// Mathematical identity encoding: preserve raw sign+operator, commutation of
// additive summands and explicit product operands. Signed literals are not
// algebraically collapsed through subtraction. Grouped polynomials remain
// structure, decimal/fraction numeric forms remain distinct.
function identity(x){
 if(x.kind==='variable')return ['letter'];
 if(x.kind==='integer')return ['integer',x.digits];
 if(x.kind==='decimal')return ['decimal',x.whole,x.fractional];
 if(x.kind==='group'){return isadd(x.child)?['parenthetical',innerIdentity(x.child)]:identity(x.child);}
 if(x.kind==='unary')return ['negative',identity(x.child)];
 if(x.kind==='fraction')return ['fraction',isadd(x.numerator)?innerIdentity(x.numerator):identity(x.numerator),identity(x.denominator)];
 if(isadd(x)){const items=flatten(x).map(t=>JSON.stringify([t.op,identity(t.node)]));return ['sum',...items.sort()];}
 if(bin(x,'*')){
  const a=identity(x.left),b=identity(x.right);
  if(x.multiplicationStyle==='implicit'&&x.right.kind==='variable')return['coefficient',a,b];
  // Explicit monomial×scalar factors commute even if the coefficient and
  // external scalar exchange roles. Preserve signed raw number forms.
  const lm=monoFactor(x.left),rm=monoFactor(x.right),la=scalarFactor(x.left),ra=scalarFactor(x.right);
  if(lm&&ra||rm&&la)return ['scaledMonomial',...[JSON.stringify(lm||rm),JSON.stringify(lm?ra:la)].sort()];
  return ['product',...[JSON.stringify(a),JSON.stringify(b)].sort()]
 }
 if(bin(x,'/'))return ['division',identity(x.left),identity(x.right)];
 throw Error('identity AST unsupported')
}
function scalarFactor(q){
 let sign=1;if(q?.kind==='group')q=q.child;
 if(q?.kind==='unary'){sign=-1;q=q.child}
 if(q?.kind==='integer'||q?.kind==='decimal'||q?.kind==='fraction'&&q.numerator?.kind==='integer'&&q.denominator?.kind==='integer'){
  const a=identity(q);return sign<0?['negative',a]:a;
 }return null
}
function monoFactor(q){
 let sign=1;if(q?.kind==='group')q=q.child;
 if(q?.kind==='unary'){sign=-1;q=q.child}
 let n=q?.kind==='variable'?['integer','1']:bin(q,'*')&&q.multiplicationStyle==='implicit'&&q.right?.kind==='variable'?scalarFactor(q.left):null;
 if(!n)return null;
 if(sign<0)n=n[0]==='negative'?n[1]:['negative',n];return n
}
function innerIdentity(x){
 function strip(q){
  if(q.kind==='group')return strip(q.child);
  if(q.kind==='unary'){const [sg,k]=strip(q.child);return[-sg,k]}
  if(bin(q,'*')&&q.multiplicationStyle==='implicit'&&q.right.kind==='variable'){const [sg,k]=strip(q.left);return[sg,['coefficient',k,['letter']]]}
  return [1,identity(q)]
 }
 return ['inner-sum',...flatten(x).map(t=>{const [sg,k]=strip(t.node);return JSON.stringify([(t.op==='-'?-1:1)*sg,k])}).sort()]
}
function structure(x){
 let groups=0,maxInner=0,hasNegative=false,values=[],denominators=[];
 function walk(n,inside=false){
  if(n.kind==='unary'){if(!(n.child?.kind==='group'&&isadd(n.child.child)))hasNegative=true;walk(n.child,inside)}
  else if(n.kind==='group'){
   const c=n.child;if(isadd(c)){need(!inside,'nested multi-term parenthesis');groups++;maxInner=Math.max(maxInner,flatten(c).length);walk(c,true)}else walk(c,inside);
  }else if(n.kind==='fraction'){
   if(isadd(n.numerator)){need(!inside,'nested multi-term fraction');groups++;maxInner=Math.max(maxInner,flatten(n.numerator).length);walk(n.numerator,true)}else walk(n.numerator,inside);
   denominators.push(Number(integer(n.denominator)));
  }else if(n.kind==='binary'){
   if(inside&&n.op==='-')hasNegative=true;walk(n.left,inside);walk(n.right,inside);
  }else if(n.kind==='integer')values.push(Number(n.digits));
  else if(n.kind==='decimal')values.push(Number(n.whole+'.'+n.fractional));
 }
 walk(x);return{terms:flatten(x).length,groups,maxInner,hasNegative,values,denominators}
}
function checkComposite(q,id,range,st){
 const top=flatten(q.expression),n=top.length,v=q.variable;
 need(n>=2,'compound requires two direct terms');
 if(id<=7){
  let scales=0,lettersSeen=0;
  for(const t of top){
   const x=t.node;let a,b,k;
   if(bin(x,id===6?'*':'/')&&x.multiplicationStyle!=='implicit'){
    // One explicit arithmetic operator in each scaled direct item.
    a=simple(x.left,v);b=simple(x.right,v);scales++;
    if(id===6&&a.k==='N'&&(b.k==='M'||b.k==='N'&&(abs(b.n)>BigInt(out[range-1])||abs(b.n)<2n)))[a,b]=[b,a];
    need(b.k==='N'&&abs(b.n)>=2n&&abs(b.n)<=BigInt(out[range-1]),'scalar outside allowed bound');
    need(abs(a.n)>=1n&&abs(a.n)<=BigInt(id===7&&a.k==='M'?50:max[range-1]),'scaled operand outside bound');
    if(id===7)need(a.n%b.n===0n,'noninteger quotient');
    if(id===6&&a.k==='N'&&b.k==='N'){
     // Two scalar integers may be interchangeable; either allowed orientation.
     // Operand/partner bound already verified in generator's chosen orientation.
    }
   }else a=simple(x,v);
   if(!b)need(abs(a.n)<=BigInt(max[range-1]),'plain operand outside range');
   if(a.k==='M')lettersSeen++;
  }
  need(scales>0&&lettersSeen>0,'missing scale or variable');
  return{n,adds:top.every(x=>x.op==='+')}
 }
 need(n===2,'fraction count must be two for ID8/9 under approved A/A projection');
 let ds=[],rawNumerators=[];
 for(const {node:x}of top){
  need(x.kind==='fraction'&&isadd(x.numerator),'each term is a two-term fraction');
  const d=integer(x.denominator);need(d>=2n&&d<=9n,'fraction denominator outside 2..9');ds.push(d);
  const t=flatten(x.numerator);need(t.length===2,'fraction numerator must have two terms');
  const a=simple(t[0].node,v),b=simple(t[1].node,v);
  need(a.k!==b.k&&abs(a.n)<=9n&&abs(b.n)<=9n&&gcd(gcd(a.n,b.n),d)===1n,'fraction numerator types, bound or reducibility');
  rawNumerators.push([a.n,b.n]);
 }
 // Independently enforce the current provisional C display candidate
 // envelope on the raw AST (not the generator's row or helper).  These
 // are technical candidate exclusions, not new student-answer limits.
 const product=ds.reduce((a,b)=>a*b,1n);
 need(product<=9n,'C display candidate denominator product >9');
 need(rawNumerators.every((ab,i)=>ab.every(n=>abs(n)*(product/ds[i])<=9n)),'C display candidate scaled numerator >9');
 need(ds.reduce(lcm,1n)<=36n,'LCM >36');
 need((new Set(ds).size===1)===(id===8),'same/different denominator ID disagreement');
 return{n,adds:top.every(x=>x.op==='+')}
}
// Source 122203 temporary independent reader from formal book §§2,3,5.
// After Stage4-9 source freezes, independently compare this to its formal
// one-question validator. Source stage-wide quotas are intentionally absent.
function readFive(q,num,st){
 const v=q.variable,cap=st<=2?9:st===3?12:15,oc=st<=3?9:12,dc=st<=3?9:12;
 const pieces=flatten(q.expression),groups=[],singles=[];
 function scaleNumber(n){
  const [x,sg]=unwrap(n);
  if(x.kind==='integer'){const z=sg*integer(x);need(z!==1n&&abs(z)<=BigInt(oc),'source 122203 integer scalar');return[z,1n]}
  need(st>=3&&x.kind==='fraction','source 122203 fraction scalar stage');
  const a=integer(x.numerator),b=integer(x.denominator);need(a<=9n&&b>=2n&&b<=9n&&gcd(a,b)===1n,'source 122203 reduced scalar');return[sg*a,b]
 }
 function groupish(x){return x?.kind==='fraction'&&isadd(x.numerator)||x?.kind==='group'&&isadd(x.child)}
 for(const t of pieces){
  const x=t.node;
  if(bin(x,'/')||bin(x,'*')&&x.multiplicationStyle!=='implicit'||bin(x,'*')&&(groupish(x.left)||groupish(x.right))){
   const right=groupish(x.right),left=groupish(x.left);
   need(left!==right&&(x.op==='*'||left),'source 122203 one group and number');
   const body=left?x.left:x.right,scale=scaleNumber(left?x.right:x.left),f=body.kind==='fraction';
   const inner=f?body.numerator:body.child,parts=flatten(inner);
   need(parts.length===2,'source 122203 two-term group');
   const a=simple(parts[0].node,v),b=simple(parts[1].node,v);
   need(a.k!==b.k&&abs(a.n)<=BigInt(cap)&&abs(b.n)<=BigInt(cap),'source 122203 inner type/value');
   if(st<=2)need(a.k==='M','source 122203 initial M-first');
   if(st===1)need(a.n>0n,'source 122203 S1 first positive');
   if(f){const d=integer(body.denominator);need(d>=2n&&d<=BigInt(dc)&&gcd(gcd(a.n,b.n),d)===1n,'source 122203 whole fraction reduced')}
   else if(st===2&&x.op==='*')need(right,'source 122203 S2 multiplier left');
   groups.push({f,side:left?'R':'L',op:x.op,scale,t})
  }else{
   const a=simple(x,v);need(abs(a.n)<=BigInt(cap),'source 122203 plain bound');singles.push(a)
  }
 }
 let id=-1;
 if(groups.length===1&&groups[0].f&&singles.length===0){const g=groups[0],neg=Number(g.scale[0]<0n);id=g.op==='/'?4+neg:g.side==='L'?2+neg:neg;}
 else if(groups.every(x=>!x.f)){
  if(groups.length===1){const g=groups[0];if(singles.length===1)id=g.op==='/'?11:singles[0].k==='M'?6:7;else if(singles.length===2&&g.op==='*'&&singles[0].k!==singles[1].k)id=8}
  else if(groups.length===2&&singles.length===0){const gs=groups.map(g=>g.op);id=gs.every(x=>x==='*')?(pieces[1].op==='+'?9:10):gs.every(x=>x==='/')?12:13;}
 }
 need(q.id===String(id),'source 122203 ID disagrees');
 if(st===2)need(groups.every((g,i)=>g.t===pieces[i]),'source 122203 S2 group before standalone');
 const ans=evalAst(q.expression,v);
 need(ans.every(([n,d])=>abs(n)<=BigInt([49,49,69,99,99][st-1])&&d<=BigInt([9,9,12,20,20][st-1])),'source 122203 answer range');
 need(st!==1||ans.every(r=>!zero(r)),'source 122203 S1 cancellation');
 return{id}
}
// Independent recreation of the *provisional generation* width envelope,
// in centipixel integer units. This is not a student-answer check, a
// mathematical acceptance criterion, or proof of full native rendered width.
function checkCWidth(q,id) {
 if(![1,2,5,6,7].includes(id))return;
 const v=q.variable;
 const digits=n=>String(abs(n)).length, digitWidth=n=>902*digits(n);
 const P=a=>a.reduce((x,r)=>x*r,1n), L=a=>a.reduce(lcm,1n), addUp=a=>a.reduce((x,y)=>x+y,0);
 const item=n=>{const [m,c]=evalAst(n,v);need(zero(m)||zero(c),'C width expected single atom');return zero(m)?{k:'N',r:c}:{k:'M',r:m}};
 const base=n=>{while(n.kind==='group'||n.kind==='unary')n=n.child;return n};
 const flattenWithSigns=n=>flatten(n).map(t=>({node:t.node,sg:t.op==='-'?-1n:1n}));
 const grouped=n=>n?.kind==='group'&&isadd(n.child)||n?.kind==='fraction'&&isadd(n.numerator);
 const fractionWidth=r=>Math.max(digitWidth(r[0]),digitWidth(r[1]))+820;
 const wrap=r=>r[1]===1n?2860:4090;
 const magnitude=(r,k)=>((r[1]===1n?(k==='M'&&abs(r[0])===1n?0:digitWidth(r[0])):fractionWidth(r))+(k==='M'?1044:0));
 // For IDs1,2, all arithmetic values in the envelope are source atom
 // magnitudes. Only ID1 counts original signed-operand wrapping.
 if(id===1||id===2){
  let atoms=[];
  const collect=n=>{const z=base(n);if(isadd(z))for(const t of flattenWithSigns(z))collect(t.node);else atoms.push(item(n));};
  if(id===1)atoms=flatten(q.expression).map(t=>item(t.node));else collect(q.expression);
  let rv=[],md=[];
  for(const k of ['M','N']){
   const vals=atoms.filter(a=>a.k===k).map(a=>a.r);if(!vals.length)continue;
   const dprod=P((id===2?atoms.map(a=>a.r):vals).map(r=>r[1])),dleast=L(vals.map(r=>r[1])),letter=k==='M'?1044:0;
   const f=vals.some(r=>r[1]>1n),n=vals.length,gap=2220*(n-1),canConvert=f&&n>1,paras=f?2680:1440;
   const widened=vals.map(r=>abs(r[0])*(dprod/r[1]));
   const unwrapped=vals.map(r=>r[1]===1n?digitWidth(r[0]):fractionWidth(r));
   const signed=vals.map(r=>r[1]===1n?digitWidth(r[0])+1410:Math.max(digitWidth(r[0])+1410,digitWidth(r[1]))+820);
   const upper=addUp(signed.map((w,i)=>canConvert?Math.max(w,Math.max(digitWidth(widened[i])+1410,digitWidth(dprod))+820):w));
   const raw=addUp(unwrapped),total=widened.reduce((a,b)=>a+b,0n),fold=digitWidth(total)+1410;
   let rw=[upper+letter*n+gap+1410],mw=[raw+letter*n+gap+1410];
   if(n>1){
    rw.push(upper+gap+letter+paras+1410);mw.push(raw+gap+letter+paras+1410);
    if(f){
     const sc=addUp(widened.map(x=>digitWidth(x)+1410));
     const lc=addUp(vals.map(r=>digitWidth(abs(r[0])*dleast/r[1])));
     const folded=Math.max(fold,digitWidth(dprod))+820;
     rw.push(Math.max(sc+gap,digitWidth(dprod))+820+letter+1410,folded+letter+1410);
     mw.push(Math.max(lc+gap+1410,digitWidth(dleast))+820+letter+1410,folded+letter);
    }else{rw.push(fold+letter);mw.push(fold+letter);}
   }
   rv.push(Math.max(...rw));md.push(Math.max(...mw));
  }
  need(addUp(rv)+2220*(rv.length-1)<=31900&&addUp(md)+2220*(md.length-1)<=27000,'C width review/model envelope');
  if(id===1){
   const negatives=atoms.filter(a=>a.r[0]<0n).length;
   const orderWidth=2220*(atoms.length-1)+1410+addUp(atoms.map(a=>magnitude(a.r,a.k)))+addUp(atoms.map(a=>wrap(a.r)).sort((a,b)=>b-a).slice(0,negatives));
   need(orderWidth<=31900,'C width retained-sign reorder envelope');
  }
  return;
 }
 // Independent AST reconstruction of original direct terms, inner raw
 // operands and scalar/inverse factors. Only accepted mathematical
 // structures have reached this point (source/composite check above).
 function piece(t){
  let x=t.node,sg=t.sg;
  // A leading additive minus is represented as unary around a grouped term.
  // Absolute widths ignore that sign; retaining it keeps evaluation exact.
  if(x.kind==='unary'&&grouped(x.child)){sg=-sg;x=x.child;}
  if(id===5){
   let body=x,scalar=null,op=null;
   if(x.kind==='binary'&&(x.op==='/'||x.op==='*')&&(grouped(x.left)||grouped(x.right))){
    body=grouped(x.left)?x.left:x.right;
    scalar=item(body===x.left?x.right:x.left).r;op=x.op;
   }
   if(grouped(body)){
    let den=1n,inside=body.child;if(body.kind==='fraction'){den=integer(body.denominator);inside=body.numerator;}
    const atoms=flattenWithSigns(inside).map(y=>{const a=item(y.node);return{k:a.k,r:mul(a.r,[y.sg,1n])}});
    let factor=scalar?(op==='/'?rat(scalar[1],scalar[0]):scalar):[1n,1n];
    factor=mul(factor,[1n,den]);
    return{atoms,scalar,op,factor,sg};
   }
   return{atoms:[item(x)],scalar:null,factor:[1n,1n],sg};
  }
  if(x.kind==='binary'&&(x.op==='/'||x.op==='*')&&x.multiplicationStyle!=='implicit'){
   let a=item(x.left),b=item(x.right);
   if(x.op==='*'&&a.k==='N'&&b.k==='M')[a,b]=[b,a];
   const scalar=b.r,op=x.op,factor=op==='/'?rat(scalar[1],scalar[0]):scalar;
   return{atoms:[a],scalar,op,factor,sg};
  }
  return{atoms:[item(x)],scalar:null,factor:[1n,1n],sg};
 }
 const terms=flattenWithSigns(q.expression).map(piece);
 if(id===5){
  // Some old delegated source shapes contain no scalar; only actual
  // distribution operations enter the raw-distributed width alternative.
  const src=Number(q.attrs.sourceId),rawDistributed=src<6||src>=11||terms.filter(t=>t.scalar).every(t=>t.scalar[1]>1n);
  let widths=[];
  for(const t of terms)for(const a of t.atoms){
   const val=mul(mul(a.r,t.factor),[t.sg,1n]);
   const evaluated=magnitude(val,a.k)+wrap(val);
   const rawAtom=magnitude(a.r,a.k)+(a.r[0]<0n?wrap(a.r):0);
   const factorWidth=t.factor[1]===1n?digitWidth(t.factor[0]):fractionWidth(t.factor);
   const raw=t.scalar&&rawDistributed?rawAtom+2220+factorWidth+(t.factor[0]<0n?wrap(t.factor):0):rawAtom;
   widths.push(Math.max(evaluated,raw));
  }
  need(2220*(widths.length-1)+450+addUp(widths)<=31900,'C width raw/evaluated distribution envelope');return;
 }
 const evals=[],gains=[],rawWidths=[];
 const signed=(r,k)=>magnitude(r,k)+(r[0]<0n?2860:0);
 for(const t of terms){
  const a=t.atoms[0],r=mul(mul(a.r,t.factor),[t.sg,1n]),val={k:a.k,r};
  evals.push(val);
  const raw=signed(a.r,a.k)+(t.scalar?signed(t.scalar,'N')+2220:0);
  const w=Math.max(raw,magnitude(r,a.k)+2860);
  rawWidths.push(w);
  if(a.k==='M')gains.push(digitWidth(r[0])+2860-w);
 }
 const sorted=gains.sort((a,b)=>b-a),groups=[];
 for(let g=1;2*g<=sorted.length;g++)for(let k=2*g;k<=sorted.length;k++)groups.push(g*(1440+1044+1410)+addUp(sorted.slice(0,k)));
 const gaps=2220*(terms.length-1),review=gaps+addUp(rawWidths)+Math.max(0,...groups);
 const model=gaps+1410+addUp(evals.map(a=>magnitude(a.r,a.k)));
 const m=evals.filter(a=>a.k==='M'),n=evals.filter(a=>a.k==='N');
 const groupedModel=m.length>1?addUp(m.map(a=>digitWidth(a.r[0])))+addUp(n.map(a=>magnitude(a.r,'N')))+gaps+1440+1044+1410:0;
 need(review<=31900&&Math.max(model,groupedModel)<=27000,'C width retained/evaluated operation envelope');
}

function row(q,num,st,phase=null){
 need(shape(q,['type','number','id','variable','expression','answer','attrs'])&&q.type==='linear'&&q.number===num&&typeof q.id==='string'&&/^[0-9]$/.test(q.id)&&letters.includes(q.variable),'question envelope');
 const id=Number(q.id),a=evalAst(q.expression,q.variable),exact=(x,r)=>arr(x)&&x.length===2&&x.every(Number.isSafeInteger)&&BigInt(x[0])===r[0]&&BigInt(x[1])===r[1];
 need(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===q.variable&&exact(q.answer.coefficient,a[0])&&exact(q.answer.constant,a[1]),'incorrect exact answer');
 need(a.every(([n,d])=>abs(n)<=30n&&d<=36n),'answer limits');
 const s=structure(q.expression),lim=caps[st-1];
 need(s.terms<=lim[0]&&s.groups<=lim[1]&&s.maxInner<=lim[2],'structure stage limits');
 const validRanges=phase==='early'?[1,2]:phase==='late'?[3,4,5]:id<6?[st,st+1]:[st];
 let r;
 if(id<6){
  need(shape(q.attrs,['sourceStage','sourceId'])&&validRanges.includes(q.attrs.sourceStage)&&typeof q.attrs.sourceId==='string'&&/^(0|[1-9][0-9]?)$/.test(q.attrs.sourceId),'review attrs/source stage');
  const z=q.attrs.sourceStage,sid=Number(q.attrs.sourceId),p={...q,id:q.attrs.sourceId,attrs:{}};
  need(id===5|| (z===1?q.variable==='x':z===2?['x','a'].includes(q.variable):true),'review source letter range');
  need(readers[id],'source 122203 formal one-question reader not attached');
  r=id<3?readers[id].readOne(p,num,'practice',z):id===3?readers[id].readOne(p,num,z,false):id===4?readers[id].readOne(p,num,limits[z-1]):readers[id].readOne(p,num,z);
  need(readers[id].allowed(sid,z,r),'source ID/type impossible in given stage');
 }else{
  need(shape(q.attrs,['rangeStage'])&&validRanges.includes(q.attrs.rangeStage),'compound range stage');
  r=checkComposite(q,id,q.attrs.rangeStage,st);
 }
 checkCWidth(q,id);
 return {id,sourceStage:q.attrs.sourceStage,rangeStage:q.attrs.rangeStage,n:s.terms,adds:r.adds,negative:s.hasNegative||id===4&&r.id>=24&&r.id<=27,category:zero(a[0])?zero(a[1])?'Z':'N':zero(a[1])?'M':'B',key:JSON.stringify(identity(q.expression)),values:s.values,denominators:s.denominators,letter:q.variable,answer:q.answer}
}
function unique(rows){need(new Set(rows.map(q=>q.key)).size===rows.length,'forbidden duplicate')}
function practice(rows,s){
 const quota=Array.from({length:10},(_,id)=>rows.filter(x=>x.id===id).length);need(eq(quota,ID[s-1]),'practice fixed ID counts');
 if(s<=2){const n=s===1?80:60;need(rows.slice(0,n).every(x=>x.id<6)&&rows.slice(n).every(x=>x.id>=6),'practice fixed block order')}
 for(let id=0;id<6;id++){const a=rows.filter(x=>x.id===id),n=a.filter(x=>x.sourceStage===s).length;need(Math.abs(n-(a.length-n))<=1,'source adjacent half range')}
 for(let i=8;i<=9;i++){const a=rows.filter(x=>x.id===i);need(a.some(x=>x.adds)&&a.some(x=>!x.adds),'fraction addition and subtraction both required')}
 unique(rows)
}
// Independent deterministic draw reproduces the approved request RNG contract,
// preserving all draws for source choices, target classes and permutations.
function expectedDraw(seed,phase){
 let h=2166136261;for(const c of seed.split(''))h=Math.imul(h^c.charCodeAt(0),16777619);
 const r=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296};
 function perm(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const reviewIds=[...perm([0,1,2]).slice(0,2),...perm([3,4,5]).slice(0,2)].sort((a,b)=>a-b),z=r()<.25;
 const termCounts=perm(phase==='early'?[2,3]:[3,4]),fractionCounts=perm(phase==='early'?[2,2]:[2,3]),addOnly=perm(phase==='early'?[true,false]:[r()<.5,false]);
 // Approved 2026-12-31 06:05/06:08 A/A: consume the historical
 // draw before projecting each ID8/9 fraction-count slot to two. Keep all
 // later RNG draws, ID counts, operation choices and old draw probabilities.
 fractionCounts[0]=fractionCounts[1]=2;
 return {zero:z,reviewIds,termCounts,fractionCounts,addOnly}
}
function exam(rows,p,plan,seed){
 need(shape(plan,['zero','reviewIds','termCounts','fractionCounts','addOnly']),'exam draw metadata shape');
 const actual=expectedDraw(seed,p);for(const k of Object.keys(actual))need(eq(plan[k],actual[k]),'seed draw disagrees '+k);
 const ids=rows.map(x=>x.id),rv=ids.slice(0,4).sort((a,b)=>a-b);need(eq(rv,actual.reviewIds)&&eq(ids.slice(4,6).sort(),[6,7])&&eq(ids.slice(6).sort(),[8,9]),'exam block ID order');
 for(let i=0;i<2;i++){need(rows.find(x=>x.id===6+i).n===actual.termCounts[i],'exam term count allocation');const a=rows.find(x=>x.id===8+i);need(a.n===actual.fractionCounts[i]&&a.adds===actual.addOnly[i],'exam fraction counts/add-sub allocation')}
 need(rows.filter(x=>x.negative).length>=(p==='early'?6:7),'exam negative minimum');
 need(eq(['B','M','N','Z'].map(c=>rows.filter(x=>x.category===c).length),[5,2,actual.zero?0:1,actual.zero?1:0]),'exam answer type quota');unique(rows)
}
function validate(r,set) {
 try{
 const mode=r.mode,p=r.phase,practiceMode=mode==='practice',st=practiceMode?p:p==='early'?1:4,n=practiceMode?100:8;
 need(obj(r)&&r.material==='122301'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024&&(practiceMode?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&['early','late'].includes(p)),'request');
 need(!practiceMode||r.seed===['mathlab','122301',1,p,'practice'].join(':'),'canonical practice seed');
 need(r.count===n&&arr(r.previous)&&(practiceMode?r.previous.length===(p-1)*100:[0,8].includes(r.previous.length)),'request history');
 need(obj(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122301-main'&&arr(set.questions)&&set.questions.length===n,'set identity/size');
 let rows=set.questions.map((q,i)=>row(q,i+1+(practiceMode?(p-1)*100:0),st,practiceMode?null:p)),prior=[];
 if(practiceMode){
  need(shape(set.plan,[]),'practice plan');
  // Production canonical seed: history must match the complete deterministic
  // raw official prefix, not merely be a mathematically valid older set.
  // The explicitly scoped alternate-seed test harness remains independent.
  if(p>1&&r.seed===['mathlab','122301',1,p,'practice'].join(':')){
   need(typeof canonicalQuestions==='function','canonical practice reconstruction unavailable');
   const prefix=canonicalQuestions(p-1);
   need(arr(prefix)&&prefix.length===(p-1)*100&&JSON.stringify(prefix)===JSON.stringify(r.previous),'forged/noncanonical official practice history')
  }
  for(let j=1;j<p;j++){const a=r.previous.slice((j-1)*100,j*100).map((q,i)=>row(q,(j-1)*100+i+1,j));practice(a,j);prior.push(...a)}
  practice(rows,p);unique([...prior,...rows])
 }else{
  exam(rows,p,set.plan,r.seed);
  need(typeof canonicalQuestions==='function','canonical 500 reconstruction unavailable');
  const canonical=canonicalQuestions();need(arr(canonical)&&canonical.length===500,'canonical 500 missing');
  let all=[];for(let j=1;j<=5;j++){const a=canonical.slice((j-1)*100,j*100).map((q,i)=>row(q,(j-1)*100+i+1,j));practice(a,j);all.push(...a)}
  unique(all);const keys=new Set(all.map(x=>x.key));need(rows.every(x=>!keys.has(x.key)),'exam overlaps official practice 500');
  if(r.previous.length){
   prior=r.previous.map((q,i)=>row(q,i+1,st,p));unique(prior);
   const ids=prior.map(x=>x.id),rev=ids.slice(0,4),ct=['B','M','N','Z'].map(z=>prior.filter(x=>x.category===z).length);
   need(rev.filter(x=>x<3).length===2&&rev.filter(x=>x>=3&&x<6).length===2&&new Set(rev).size===4&&eq(ids.slice(4,6).sort(),[6,7])&&eq(ids.slice(6).sort(),[8,9]),'previous exam block structure');
   const nn=prior.slice(4,6).map(x=>x.n).sort(),ff=prior.slice(6).map(x=>x.n).sort(),add=prior.slice(6).filter(x=>x.adds).length;
   need(eq(nn,p==='early'?[2,3]:[3,4])&&eq(ff,[2,2])&&(p==='early'?add===1:add<=1),'previous exam fixed structures');
   need(ct[0]===5&&ct[1]===2&&ct[2]+ct[3]===1&&prior.filter(x=>x.negative).length>=(p==='early'?6:7),'previous exam category/signed conditions');
   need(prior.every(x=>!keys.has(x.key)),'previous exam has forbidden canonical practice overlap');
  }
 }
 const old=new Set(prior.map(x=>x.key)),frequency={number:{},denominator:{},letter:{},answer:{}};
 for(const x of rows){for(const [k,a]of [['number',x.values],['denominator',x.denominators],['letter',[x.letter]],['answer',[JSON.stringify(x.answer.coefficient),JSON.stringify(x.answer.constant)]]])for(const v of a){const z=frequency[k];z[v]=(z[v]||0)+1}}
 return{ok:true,errors:[],metrics:{negative:rows.filter(x=>x.negative).length,answerTypes:['B','M','N','Z'].map(c=>rows.filter(x=>x.category===c).length),previousOverlap:rows.filter(x=>old.has(x.key)).length,frequency}}
 }catch(e){return{ok:false,errors:[{code:'122301-INDEPENDENT',detail:String(e.message)}]}}
}
return Object.freeze({validate,readOne:row,identity:x=>JSON.stringify(identity(x))})
}
if(typeof module==='object'&&module.exports)module.exports=make122301Validator;
/* 122301 mandatory exact arithmetic and independent educational syntax check.
 * No product side effects; factory composed by release lead. */
function make122301Judgment(linear,sourceJudgments){
'use strict';
const ids=['122101','122102','122103','122201','122202','122203'];
let bound=false;
function bindSourceJudgments(values){
 if(bound||!Array.isArray(values)||values.length!==ids.length||new Set(values).size!==ids.length||
    values.some((a,i)=>!a||!Object.isFrozen(a)||a.metadata?.materialId!==ids[i]||a.metadata?.questionType!=='linear'||
      Object.hasOwn(a.metadata,'judgmentSourceMaterials')||
      !['judgeInput','getInitialStage','getForcedStage','getForcedModel'].every(k=>typeof a[k]==='function')))return false;
 sourceJudgments=Object.freeze([...values]);bound=true;return true;
}
if(sourceJudgments!==undefined&&!bindSourceJudgments(sourceJudgments))throw Error('122301 source judgment binding');

const abs=n=>n<0n?-n:n,gcd=(a,b)=>b?gcd(b,a%b):abs(a);
const bin=(n,o)=>n?.kind==='binary'&&n.op===o;
const integer=n=>n?.kind==='integer'&&/^(0|[1-9][0-9]*)$/.test(n.digits)?BigInt(n.digits):null;
const kids=n=>['child','left','right','numerator','denominator'].map(k=>n[k]).filter(Boolean);
const any=(n,p)=>p(n)||kids(n).some(x=>any(x,p));
const walk=(n,f)=>{f(n);kids(n).forEach(x=>walk(x,f))};
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const plus=(a,b)=>{let n=a[0]*b[1]+b[0]*a[1],d=a[1]*b[1],g=gcd(n,d);return[n/g,d/g]};
const rawRat=(n,d)=>'('+n+')/('+d+')';
const isAdd=n=>bin(n,'+')||bin(n,'-');
const unwrap=n=>n.kind==='group'?unwrap(n.child):n;
function signed(n){
 if(bin(n,'*')&&n.multiplicationStyle==='implicit'&&n.left?.kind==='unary'&&n.left.op==='-')return {value:{...n,left:n.left.child},sign:-1n};
 if(n?.kind==='unary'&&n.op==='-')return {value:n.child,sign:-1n};
 return {value:n,sign:1n};
}
function terms(n,sign=1n,out=[]){
 if(isAdd(n)){terms(n.left,sign,out);terms(n.right,sign*(n.op==='-'?-1n:1n),out)}
 else out.push({n,sign});return out;
}
function positiveRatio(n){
 let i=integer(n);if(i!==null)return i>0n?[i,1n]:null;
 if(n?.kind!=='fraction')return null;
 let a=integer(n.numerator),d=integer(n.denominator);
 return a!==null&&d!==null&&a>0n&&d>1n&&gcd(a,d)===1n?[a,d]:null;
}
function mono(n,v){
 if(n?.kind==='variable'&&n.name===v)return [1n,1n];
 if(bin(n,'*')&&n.multiplicationStyle==='implicit'&&n.right.kind==='variable'&&n.right.name===v){
  const coeff=n.left.kind==='group'&&n.left.child.kind==='fraction'?n.left.child:n.left;const r=positiveRatio(coeff);return r&&!(r[0]===1n&&r[1]===1n)?r:null;
 }
 if(bin(n,'*')&&n.multiplicationStyle==='implicit'&&n.right.kind==='fraction'&&n.right.numerator.kind==='variable'&&n.right.numerator.name===v){const a=integer(n.left),d=integer(n.right.denominator);return a!==null&&a>1n&&d!==null&&d>1n&&gcd(a,d)===1n?[a,d]:null}
 if(n?.kind==='fraction'){
  const a=monoInt(n.numerator,v),d=integer(n.denominator);
  return a!==null&&d!==null&&d>1n&&gcd(a,d)===1n?[a,d]:null;
 }
 return null;
}
function monoInt(n,v){
 if(n?.kind==='variable'&&n.name===v)return 1n;
 if(bin(n,'*')&&n.multiplicationStyle==='implicit'&&n.right.kind==='variable'&&n.right.name===v){
  const a=integer(n.left);return a!==null&&a>1n?a:null;
 }return null;
}
function splitStandard(n,v,integerOnly=false){
 if(integer(n)===0n)return {a:[0n,1n],b:[0n,1n]};
 // Canonical top-level two terms; no nested summation, trailing negatives, +(-).
 let list;
 if(isAdd(n)){if(isAdd(n.left)||isAdd(n.right)||n.right.kind==='unary')return null;
  list=[{...signed(n.left)}, {value:n.right,sign:n.op==='-'?-1n:1n}];
 }else list=[signed(n)];
 let a=[0n,1n],b=[0n,1n];
 for(let j=0;j<list.length;j++){
  let {value,sign}=list[j];const m=mono(value,v),c=positiveRatio(value);
  if(m){if(j!==0||a[0]!==0n||b[0]!==0n||integerOnly&&m[1]!==1n)return null;a=[sign*m[0],m[1]]}
  else if(c){if(b[0]!==0n||integerOnly&&c[1]!==1n)return null;b=[sign*c[0],c[1]]}
  else return null;
 }return {a,b};
}
function standard(n,v){
 let x=signed(n);
 // A single signed fraction with a genuinely two-term integer numerator.
 if(x.value?.kind==='fraction'){
  let den=integer(x.value.denominator),t=splitStandard(x.value.numerator,v,true);
  if(den!==null&&den>1n&&t&&t.a[0]!==0n&&t.b[0]!==0n&&gcd(gcd(t.a[0],t.b[0]),den)===1n){
   // A leading minus on the whole numerator is allowed only when standard
   // numerator ordering is preserved; both signs are mathematically exact.
   return true;
  }
 }
 return !!splitStandard(n,v);
}
function denominators(n){
 let ds=[];walk(n,x=>{if(x.kind==='fraction'){let d=linear.evaluateExact(x.denominator,'x').constant;if(d[1]===1n&&d[0]!==0n)ds.push(abs(d[0]))}});
 return ds;
}
function originalProduct(q){return denominators(q.expression).reduce((a,b)=>a*b,1n)}
// 122301 only: the approved common-denominator ceiling applies to the
// unreduced denominator of each multiplicative atom. Aligned additive terms
// are distinct atoms (do not multiply 6 and 6 in A/6+B/6). A nested quotient
// must not bypass the ceiling simply because each written denominator fits.
function commonDenominatorWithin(q,n){
 const cap=originalProduct(q),max=(a,b)=>a>b?a:b;
 let ok=true;
 function rawDenom(x){
  if(integer(x)!==null||x.kind==='variable'||x.kind==='decimal')return 1n;
  if(x.kind==='group'||x.kind==='unary')return rawDenom(x.child);
  if(isAdd(x))return max(rawDenom(x.left),rawDenom(x.right));
  if(bin(x,'*')){
   const d=rawDenom(x.left)*rawDenom(x.right);if(d>cap)ok=false;return d;
  }
  if(x.kind==='fraction'||bin(x,'/')){
   const a=x.kind==='fraction'?x.numerator:x.left,b=x.kind==='fraction'?x.denominator:x.right;
   const bd=rawDenom(b),e=linear.evaluateExact(b,q.variable).constant;
   const d=rawDenom(a)*abs(e[0]);if(bd>cap||d>cap)ok=false;return d;
  }
  return 1n;
 }
 const d=rawDenom(n);
 return ok&&d<=cap&&denominators(n).every(x=>x<=cap);
}
// Teacher-authorized C supplementary rule: inspect the raw input tree, not
// its length or normalized mathematical value. Keep one meaningful sign
// pair, useful grouping, and a single /1 produced by a legitimate reduction.
// Cross-fraction compensation: only ID8/9 and an original-atom proof
// of a gratuitous sign. A merely positive result does not imply that the
// original term had no negative sign. When a matching original subset can
// carry negative provenance, or the decomposition is uncertain, retain the
// existing educational decision; do not deny necessary sign distribution.
function gratuitousPositiveFractionSigns(ctx,n){
 const q=ctx.question;if(!['8','9'].includes(q.id))return false;
 function negativeHead(t){
  t=unwrap(t);
  if(t.kind==='unary')return t.op==='-';
  if(bin(t,'*')&&t.multiplicationStyle==='implicit'&&t.right.kind==='variable')return negativeHead(t.left);
  return false;
 }
 function negativeNumerator(t){
  t=unwrap(t);
  if(bin(t,'*')&&t.multiplicationStyle==='implicit'&&t.right.kind==='variable')return negativeNumerator(t.left);
  if(t.kind!=='fraction')return false;
  return negativeHead(t.numerator)||negativeNumerator(t.numerator);
 }
 const decorated=terms(n).filter(t=>t.sign<0n&&negativeNumerator(t.n)||
   any(t.n,x=>x.kind==='unary'&&x.op==='-'&&negativeNumerator(x.child)||bin(x,'-')&&negativeNumerator(x.right)));
 if(!decorated.length)return false;
 const hasMinus=t=>any(t,x=>x.kind==='unary'&&x.op==='-'||bin(x,'-'));
 const zero=[0n,1n],rat=(a,b)=>{if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]},
 times=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),atoms=[];
 function visit(t,weight=[1n,1n],negative=false){
  if(t.kind==='group')return visit(t.child,weight,negative);
  if(t.kind==='unary')return visit(t.child,t.op==='-'?[-weight[0],weight[1]]:weight,negative||t.op==='-');
  if(isAdd(t)){
   visit(t.left,weight,negative);
   visit(t.right,t.op==='-'?[-weight[0],weight[1]]:weight,negative||t.op==='-');return;
  }
  if(t.kind==='fraction'){
   const den=linear.evaluateExact(t.denominator,q.variable);
   if(den.coefficient[0]!==0n||den.constant[1]!==1n||den.constant[0]<=0n)throw Error('undemonstrated source denominator');
   return visit(t.numerator,times(weight,[1n,den.constant[0]]),negative||hasMinus(t.denominator));
  }
  const a=linear.evaluateExact(t,q.variable),neg=negative||hasMinus(t);
  if(a.coefficient[0]!==0n)atoms.push({v:[times(a.coefficient,weight),zero],neg});
  if(a.constant[0]!==0n)atoms.push({v:[zero,times(a.constant,weight)],neg});
 }
 try{
  visit(q.expression);
  // Current C candidate uses two two-term original fractions. More than
  // four atoms is deliberately outside this proof, not a new rejection.
  if(!atoms.length||atoms.length>4)return false;
  return decorated.some(t=>{
   const e=linear.evaluateExact(t.n,q.variable),want=[e.coefficient,e.constant].map(r=>[r[0]*t.sign,r[1]]);
   let matched=false;
   for(let mask=1;mask<(1<<atoms.length);mask++){
    let total=[zero,zero],neg=false;
    for(let i=0;i<atoms.length;i++)if(mask&(1<<i)){total=total.map((r,j)=>plus(r,atoms[i].v[j]));neg=neg||atoms[i].neg;}
    if(total.every((r,j)=>eq(r,want[j]))){if(neg)return false;matched=true;}
   }
   return matched;
  });
 }catch{return false;}
}
// In the additive fraction IDs a literal /1 nested in another fraction
// is not an original operand. Reject an inserted /1 unless an earlier
// accepted equivalent integer fraction demonstrates actual reduction to
// denominator 1. A standalone integerization, a reciprocal source, and a
// non-unit nested denominator are not affected by this local check.
function gratuitousNestedOne(ctx,n){
 const q=ctx.question;if(!['8','9'].includes(q.id))return false;
 const candidates=[];
 function collect(t,inside=false){
  if(t.kind==='fraction'){
   if(inside&&integer(unwrap(t.denominator))===1n)candidates.push(t);
   inside=true;
  }
  kids(t).forEach(x=>collect(x,inside));
 }
 collect(n);if(!candidates.length)return false;
 const evidence=[q.expression];
 for(const t of ctx.acceptedSteps||[]){try{evidence.push(linear.parseInput(t,q.variable))}catch{return false}}
 const potentiallyReduced=[];
 try{
  for(let i=0;i<evidence.length;i++)walk(evidence[i],x=>{
   if(x.kind!=='fraction')return;
   const d=integer(unwrap(x.denominator));
   if(d!==null&&(d>1n||i===0&&d===1n)){
    const r=linear.evaluateExact(x,q.variable);
    if(r.coefficient[1]===1n&&r.constant[1]===1n)potentiallyReduced.push(r);
   }
  });
  return candidates.some(x=>{
   const r=linear.evaluateExact(x,q.variable);
   return !potentiallyReduced.some(y=>eq(y.coefficient,r.coefficient)&&eq(y.constant,r.constant));
  });
 }catch{return false;}
}
// 122301 additive fraction paths: multiplying by 1 disappears from the
// exact-rational/atom comparison. Check the written multiplication before
// the LCM shortcut. A source literal 1 can remain in a genuine numerator
// scaling, and 1 obtained by reducing a variable coefficient is legitimate;
// an invented or repeated neutral factor is not calculation progress.
// The source review IDs retain their own approved product/reduction maps,
// and ID6/7 retain their existing original-operation provenance check.
function gratuitousUnitProduct(ctx,n){
 const q=ctx.question;if(!['8','9'].includes(q.id))return false;
 const v=q.variable,zero=[0n,1n];
 const rat=(a,b)=>{if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]};
 const equalPair=(a,b)=>eq(a[0],b[0])&&eq(a[1],b[1]);
 const evalPair=t=>{const z=linear.evaluateExact(t,v);return[z.coefficient,z.constant]};
 const neutral=t=>{
  // A displayed sum/difference producing 1 can be actual collection of
  // like terms, not an inserted literal unit. Leave it to validIntermediate.
  t=unwrap(t);const I=integer(t);if(I!==null)return I===1n;
  if(t.kind==='variable'||any(t,x=>isAdd(x)||x.kind==='variable'))return false;
  const a=evalPair(t);return eq(a[0],zero)&&eq(a[1],[1n,1n]);
 };
 const unitNode=x=>bin(x,'*')&&(neutral(x.left)||neutral(x.right));
 // Multiplicative chains with two or more neutral factors are never
 // a genuine operation in the two-additive-fraction source IDs.
 const strip=t=>t.kind==='group'||t.kind==='unary'?strip(t.child):t;
 const unitChain=t=>{t=strip(t);return bin(t,'*')?(unitNode(t)?1:0)+unitChain(t.left)+unitChain(t.right):0};
 function atoms(root){
  const out=[];
  function visit(t,D=1n,s=1n){
   if(t.kind==='group')return visit(t.child,D,s);
   if(t.kind==='unary')return visit(t.child,D,t.op==='-'?-s:s);
   if(isAdd(t)){
    visit(t.left,D,s);visit(t.right,D,t.op==='-'?-s:s);return;
   }
   if(t.kind==='fraction'){
    const d=integer(unwrap(t.denominator));
    if(d===null||d<=0n)throw Error('unknown denominator provenance');
    return visit(t.numerator,D*d,s);
   }
   // The outer atomic term, not a digit encountered elsewhere, supplies
   // provenance. A standalone x is not a written source literal 1.
   const value=evalPair(t),scaled=value.map(r=>rat(r[0]*s,r[1]*D));
   let units=0,literalUnit=false;
   walk(t,x=>{if(unitNode(x)){units++;literalUnit=literalUnit||integer(unwrap(x.left))===1n||integer(unwrap(x.right))===1n}});
   const raw=unwrap(t),explicitOne=integer(raw)===1n;
   const reducedOne=D>1n&&eq(value[1],zero)&&
     (eq(value[0],[D,1n])||eq(value[0],[-D,1n]));
   // Multiplying a whole group by a newly inserted 1 is never a
   // per-term numerator scaling or a coefficient reduction.
   const mixed=value[0][0]!==0n&&value[1][0]!==0n;
   const variableUnit=units===1&&eq(value[1],zero)&&
     (eq(value[0],[1n,1n])||eq(value[0],[-1n,1n]));
   out.push({D,value:scaled,units,literalUnit,explicitOne,reducedOne,mixed,variableUnit});
  }
  visit(root);return out;
 }
 try{
  if(!any(n,unitNode))return false;
  if(any(n,x=>bin(x,'*')&&unitChain(x)>1))return true;
  const dst=atoms(n).filter(a=>a.units);
  if(!dst.length)return false;
  let previous=q.expression;
  for(const s of ctx.acceptedSteps||[])previous=linear.parseInput(s,v);
  const src=atoms(previous),used=new Set();
  function match(i){
   if(i===dst.length)return true;
   const d=dst[i];if(d.units!==1||d.mixed)return false;
   for(let j=0;j<src.length;j++){
    if(used.has(j))continue;
    const a=src[j];
    if(!equalPair(a.value,d.value))continue;
    // Show a literal constant 1 times the actual new LCM multiplier,
    // or spell the 1 coefficient created by a real reduction. Never
    // insert an additional unit into an already-calculated term.
    const actualScaling=a.explicitOne&&d.literalUnit&&d.D>a.D&&d.D%a.D===0n;
    const actualReduction=a.reducedOne&&d.D===1n&&d.variableUnit;
    if(!actualScaling&&!actualReduction)continue;
    used.add(j);if(match(i+1))return true;used.delete(j);
   }
   return false;
  }
  return !match(0);
 }catch{
  // Original-format and exact math validation ran already. Unknown
  // provenance is not a sufficient basis to reject a reasonable step.
  return false;
 }
}
function unnecessaryNotation(n){
 const leadingZero=x=>typeof x==='string'&&x.length>1&&x.startsWith('0');
 const quotient=x=>x.kind==='fraction'||bin(x,'/');
 const num=x=>x.kind==='fraction'?x.numerator:x.left;
 const den=x=>x.kind==='fraction'?x.denominator:x.right;
 const unsigned=x=>x.kind==='group'||x.kind==='unary'?unsigned(x.child):x;
 function signRun(x){
  let count=0;
  for(;;){
   if(x.kind==='group'){x=x.child;continue}
   if(x.kind==='unary'){count++;x=x.child;continue}
   // The parser may place the minus on the coefficient in -3x rather
   // than directly over the whole implicit product.
   if(bin(x,'*')&&x.multiplicationStyle==='implicit'&&x.right.kind==='variable'){x=x.left;continue}
   return count;
  }
 }
 return any(n,x=>
  x.kind==='integer'&&leadingZero(x.digits)||
  x.kind==='decimal'&&leadingZero(x.whole)||
  x.kind==='unary'&&(x.child.kind==='unary'||signRun(x)>2)||
  x.kind==='group'&&x.child.kind==='group'||
  quotient(x)&&integer(unwrap(den(x)))===1n&&quotient(unsigned(num(x)))
 );
}
function normalized(n){
 // Drop transparent parentheses and normalize unary minus on simple monomial
 // so visually identical re-entry is also equal to raw generator spelling.
 if(n.kind==='group')return normalized(n.child);
 if(n.kind==='unary'&&n.op==='-'&&bin(n.child,'*')&&n.child.multiplicationStyle==='implicit'&&n.child.right.kind==='variable')return normalized({...n.child,left:{kind:'unary',op:'-',child:n.child.left}});
 const r={...n};for(const k of ['child','left','right','numerator','denominator'])if(r[k])r[k]=normalized(r[k]);return r;
}
const key=n=>JSON.stringify(normalized(n));
function hasAcceptedShape(ctx,n){
 const k=key(n),v=ctx.question.variable;
 return (ctx.acceptedSteps||[]).some(t=>{try{return key(linear.parseInput(t,v))===k}catch{return false}});
}
function metrics(n,v){
 // Distinguish calculation operations, compound groups still to expand,
 // denominator alignment, uncombined fractions/like terms and reduction.
 let work=0,grouped=0,frac=0,termsN=0,reducible=0,coefficientWork=0;
 let ds=[];
 walk(n,x=>{
  if(bin(x,'*')){const left=unwrap(x.left),right=unwrap(x.right);
   if(x.multiplicationStyle==='implicit'&&(right.kind==='variable'||right.kind==='fraction'&&right.numerator.kind==='variable'&&integer(right.denominator)!==null&&integer(signed(left).value)!==null)){
    if(isAdd(left))coefficientWork++;
   } else {work++;if(isAdd(left)||isAdd(right))grouped++}
  }else if(bin(x,'/')){work++;if(isAdd(unwrap(x.left)))grouped++}
  if(x.kind==='group'&&isAdd(x.child))grouped++;
  if(isAdd(x))termsN++;
  if(x.kind==='fraction'){
   frac++;
   const d=integer(x.denominator);
   if(d!==null&&d>0n){ds.push(String(d));const a=linear.evaluateExact(x.numerator,v);
    if(a.coefficient[1]===1n&&a.constant[1]===1n&&gcd(gcd(a.coefficient[0],a.constant[0]),d)>1n)reducible++;
   }
  }
 });
 return [work,grouped, new Set(ds).size,frac,termsN,coefficientWork,reducible];
}
function less(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false}
function atomic(n,v,sign=1n){
 if(n.kind==='group')return atomic(n.child,v,sign);
 if(n.kind==='unary')return atomic(n.child,v,sign*(n.op==='-'?-1n:1n));
 if(isAdd(n))return [...atomic(n.left,v,sign),...atomic(n.right,v,sign*(n.op==='-'?-1n:1n))];
 const rat=(a,b=1n)=>{if(b<0n){a=-a;b=-b}let g=gcd(a,b);return[a/g,b/g]};
 const times=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),over=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
 if(n.kind==='fraction'||bin(n,'/')){
   const x=n.kind==='fraction'?n.numerator:n.left,d=n.kind==='fraction'?n.denominator:n.right;
   if(isAdd(unwrap(x))){const t=linear.evaluateExact(d,v);return atomic(x,v,sign).map(pair=>pair.map(r=>over(r,t.constant)))}
 }
 if(bin(n,'*')){
   let a=n.left,b=n.right;
   if(!isAdd(unwrap(a))&&isAdd(unwrap(b)))[a,b]=[b,a];
   if(isAdd(unwrap(a))){
     const t=linear.evaluateExact(b,v);
     return atomic(a,v,sign).map(([m,c])=>[plus(times(m,t.constant),times(c,t.coefficient)),times(c,t.constant)]);
   }
 }
 const z=linear.evaluateExact(n,v);
 return [[z.coefficient,[0n,1n]],[[0n,1n],z.constant]].filter((t,i)=>t[0][0]||t[1][0]||i===0&&z.coefficient[0]===0n&&z.constant[0]===0n).map(t=>t.map(r=>[sign*r[0],r[1]]));
}
function partition(q,n){
 const v=q.variable,src=atomic(q.expression,v),dst=atomic(n,v);
 if(src.length>12||dst.length>src.length)return false;
 const full=(1<<src.length)-1,cache=new Map;
 function sum(mask){if(cache.has(mask))return cache.get(mask);let x=[[0n,1n],[0n,1n]];for(let i=0;i<src.length;i++)if(mask&(1<<i))x=x.map((r,j)=>plus(r,src[i][j]));cache.set(mask,x);return x}
 function dfs(i,remaining){if(i===dst.length)return remaining===0;for(let m=remaining;m;m=(m-1)&remaining){const x=sum(m);if(x.every((r,j)=>eq(r,dst[i][j]))&&dfs(i+1,remaining^m))return true}return false}
 return dfs(0,full);
}
function forbidden(n,v){
 return any(n,x=>x.kind==='decimal'||x.kind==='unary'&&x.op==='+'||
  x.kind==='fraction'&&(!integer(x.denominator)||integer(x.denominator)<0n));
}
function relevantGroups(n,parent=null,side=null){
 if(n.kind==='group'){
  const c=n.child;
  if(!parent||parent.kind==='group')return false;
  const negative=c.kind==='unary'&&c.op==='-'||(bin(c,'*')&&c.multiplicationStyle==='implicit'&&c.left?.kind==='unary'&&c.left.op==='-');
  // A parenthesized negative addend is meaningful notation: e.g. +(-3/4).
  // Grouped coefficient sum / fractional coefficient before the letter is
  // also a standard operation structure; do not restrict that display.
  const useful=(isAdd(parent)&&side==='right'&&negative)||
   (parent.kind==='binary'&&['*','/'].includes(parent.op)&&(negative||isAdd(c)||c.kind==='fraction'))||
   (parent.kind==='unary'&&isAdd(c));
  if(!useful)return false;
 }
 return ['child','left','right','numerator','denominator'].every(k=>!n[k]||relevantGroups(n[k],n,k));
}
// Stage12 A: compare the actual displayed denominator of each additive
// atom. Exact value equality, source provenance, educational progression
// and final formats are independent conditions. Never infer "通分" merely
// because the final polynomial happens to contain a larger denominator.
const lcm=(a,b)=>a/gcd(a,b)*b;
const reduceRat=(a,b)=>{const g=gcd(a,b);return[a/g,b/g]};
function displayedAtoms(n,v){
 const out=[];
 function visit(x,sign=1n,scale=1n,d=1n,variable=false){
  if(x.kind==='group')return visit(x.child,sign,scale,d,variable);
  if(x.kind==='unary')return visit(x.child,sign*(x.op==='-'?-1n:1n),scale,d,variable);
  if(isAdd(x)){
   visit(x.left,sign,scale,d,variable);
   visit(x.right,sign*(x.op==='-'?-1n:1n),scale,d,variable);return;
  }
  if(x.kind==='fraction'){
   const den=integer(x.denominator);
   if(den===null||den<=0n)throw Error('not displayed positive integer denominator');
   return visit(x.numerator,sign,scale,d*den,variable);
  }
  if(bin(x,'*')){
   const a=unwrap(x.left),b=unwrap(x.right);
   if(b.kind==='variable'&&b.name===v&&!variable)return visit(a,sign,scale,d,true);
   const ia=integer(a),ib=integer(b);
   if(ia!==null)return visit(b,sign,scale*ia,d,variable);
   if(ib!==null)return visit(a,sign,scale*ib,d,variable);
  }
  // The remaining expression is an atom, not a new additive operation.
  // Existing provenance and format checks still run; retain the displayed
  // denominator even if a factor can mathematically be reduced.
  const a=linear.evaluateExact(x,v),raw=denominators(x).reduce((a,b)=>a*b,d);
  if(variable&&a.coefficient[0]!==0n)throw Error('nonlinear coefficient');
  let made=false;
  for(const [k,r] of [['M',a.coefficient],[variable?'M':'N',a.constant]]){
   if(r[0]===0n)continue;
   // d describes division introduced by parent fraction(s); local r is
   // already exact and may itself contain a fractional value.
   out.push({k,r:reduceRat(r[0]*scale*sign,r[1]*d),d:raw});made=true;
  }
  // A genuinely calculated zero coefficient is distinct from introducing
  // a gratuitous zero product. The latter is rejected separately.
  if(!made)out.push({k:variable||any(x,y=>y.kind==='variable')?'M':'N',r:[0n,1n],d:raw});
 }
 try{visit(n);return out;}catch{return null;}
}
function correspondingAtoms(src,dst,denomOk){
 if(src.length>12||dst.length>src.length)return false;
 // A proven completely cancelled group can be omitted in a later line.
 if(!dst.length)return src.reduce((r,a)=>plus(r,a.r),[0n,1n])[0]===0n;
 function dfs(i,remaining){
  if(i===dst.length)return remaining===0;
  for(let mask=remaining;mask;mask=(mask-1)&remaining){
   let r=[0n,1n],L=1n,p=[];
   for(let j=0;j<src.length;j++)if(mask&(1<<j)){
    r=plus(r,src[j].r);L=lcm(L,src[j].d);p.push(src[j]);
   }
   if(eq(r,dst[i].r)&&denomOk(dst[i],L,p)&&dfs(i+1,remaining^mask))return true;
  }
  return false;
 }
 return dfs(0,(1<<src.length)-1);
}
// A skipped local reduction is reasonable: for each preserved atom the
// effective denominator may be reduced from its displayed raw denominator
// to any divisor consistent with that exact value. The chosen common
// denominator must be an LCM of such effective denominators, not a
// gratuitous extra common multiple.
function possibleLeastDenominator(src,D){
 if(D<1n||src.some(a=>D%a.r[1]!==0n))return false;
 // gcd(a.d,D) is the largest divisor of a.d also dividing D. If each
 // exact denominator divides D, using these effective denominators is
 // a valid reduction, and no smaller choice can yield a larger LCM.
 return src.reduce((L,a)=>lcm(L,gcd(a.d,D)),1n)===D;
}
function directlyAdditiveFractions(n){
 const d=[];
 for(const t of terms(n)){
  let x=unwrap(t.n);
  while(x?.kind==='unary')x=unwrap(x.child);
  if(x?.kind!=='fraction'||!isAdd(unwrap(x.numerator)))return null;
  const den=integer(x.denominator);
  if(den===null||den<1n)return null;
  d.push(den);
 }
 return d.length>=2?d:null;
}
function id9Commonization(q,n,previous){
 // A stacked quotient is not a written common-denominator conversion.
 // Do not reclassify prior rejected arbitrary nested denominator products
 // as newly permitted pending inputs.
 const nested=any(n,x=>x.kind==='fraction'&&any(x.numerator,y=>y.kind==='fraction'));
 const src=displayedAtoms(previous,q.variable),dst=displayedAtoms(n,q.variable);
 if(!src||!dst)return {recognized:false,progress:false,pending:false};
 if(nested){
  // Keep an already lawful nested calculation if its raw denominator
  // is a divisor of the legitimate whole/local LCM. A gratuitous nested
  // quotient must not circumvent the new alignment rule, but isn't
  // classified as a simple explicitly written common-denominator choice.
  const whole=directlyAdditiveFractions(previous);
  const allowed=k=>whole?whole.reduce(lcm,1n):src.filter(a=>a.k===k).reduce((L,a)=>lcm(L,a.d),1n);
  if(dst.some(a=>allowed(a.k)%a.d!==0n))return {recognized:true,progress:false,pending:false,invalid:true};
  return {recognized:false,progress:false,pending:false};
 }
 const srcFor=k=>src.filter(x=>x.k===k),dstFor=k=>dst.filter(x=>x.k===k);
 const kinds=['M','N'];
 // The whole-polynomial fractions may be converted together before any
 // separation into M/N groups. Both groups must retain source atoms.
 const ds=directlyAdditiveFractions(previous);
 const globalD=dst[0]?.d;
 if(ds&&new Set(ds.map(String)).size>1&&globalD>1n&&dst.length>=3&&dst.every(x=>x.d===globalD)&&
    ds.every(d=>globalD%d===0n)&&kinds.every(k=>correspondingAtoms(srcFor(k),dstFor(k),()=>true))){
  const L=ds.reduce(lcm,1n);
  return {recognized:true,progress:true,pending:globalD!==L};
 }
 // After separation (or a simultaneous separation/reduction), M and N
 // can advance independently. Do not force both groups onto one denominator.
 let progress=false,pending=false;
 for(const k of kinds){
  const old=srcFor(k),cur=dstFor(k);
  if(!old.length&&!cur.length)continue;
  const D=cur[0]?.d;
  const aligned=old.length>=2&&cur.length>=2&&D>1n&&cur.every(x=>x.d===D)&&
   new Set(old.map(x=>String(x.d))).size>1&&old.every(x=>D%x.r[1]===0n)&&
   correspondingAtoms(old,cur,()=>true);
  if(aligned){
   progress=true;
   if(!possibleLeastDenominator(old,D))pending=true;
   continue;
  }
  // No actual alignment in this group: each displayed denominator must
  // remain compatible with the exact source subset or a reduction of it.
  // This also forbids a new enlargement of an already-common/single
  // term and protects the other group when just one group advances.
  if(!correspondingAtoms(old,cur,(a,L)=>L%a.d===0n))return {recognized:true,progress:false,pending:false,invalid:true};
 }
 return {recognized:true,progress,pending};
}
// Explicitly reject inserted neutral products, not the ordinary 0x
// that results from a genuine same-kind cancellation. Source/progression
// provenance is still checked afterwards. Existing source zero products
// are preserved; an arbitrary newly created factor times zero is not.
function gratuitousZeroProduct(ctx,n){
 const q=ctx.question,evidence=new Set();
 if(!['6','7'].includes(q.id))return false;
 const add=x=>walk(x,t=>{if(bin(t,'*'))evidence.add(key(t))});
 add(q.expression);
 for(const s of ctx.acceptedSteps||[]){try{add(linear.parseInput(s,q.variable))}catch{}}
 return any(n,x=>{
  if(!bin(x,'*')||evidence.has(key(x)))return false;
  // An additive coefficient such as (3-3)x is actual cancellation,
  // not a newly introduced zero factor. ID6/7 only calculate original
  // multiplications/divisions and collect integer like terms: any new
  // extra product that creates a neutral zero is not that progression.
  const e=linear.evaluateExact(x,q.variable);
  if(e.coefficient[0]!==0n||e.constant[0]!==0n)return false;
  const signedBody=t=>{t=unwrap(t);while(t.kind==='unary')t=unwrap(t.child);return t};
  const t=signedBody(x.left),r=unwrap(x.right);
  if(x.multiplicationStyle==='implicit'&&r.kind==='variable'&&(integer(t)===0n||isAdd(t)))return false;
  return true;
 });
}
function validIntermediate(q,n,previous){
 if(!relevantGroups(n))return false;
 if(forbidden(n,q.variable)||key(n)===key(q.expression)||key(n)===key(previous)||!partition(q,n))return false;
 if(['6','7'].includes(q.id)){
  if(any(n,x=>x.kind==='fraction'))return false;
  const oldOps=new Set();walk(previous,x=>{if(bin(x,'/')||bin(x,'*')&&x.multiplicationStyle==='explicit')oldOps.add(key(x))});
  if(any(n,x=>(bin(x,'/')||bin(x,'*')&&x.multiplicationStyle==='explicit')&&!oldOps.has(key(x))))return false;
 }
 if(q.id==='8'&&!commonDenominatorWithin(q,n))return false;
 if(q.id==='9'){const a=id9Commonization(q,n,previous);if(a.invalid||(!a.recognized&&!commonDenominatorWithin(q,n)))return false;if(a.progress)return true;}
 // A coefficient expression such as (-6+4)x is meaningful collection even
 // though it introduces a group; require one direct coefficient sum and an
 // original/previous uncombined pair of like terms.
 const cur=metrics(n,q.variable),old=metrics(previous,q.variable);
 if(less(cur,old))return true;
 // Separation of a multi-term numerator into corresponding individual terms
 // is a meaningful step even if the number of displayed fractions grows.
 const multi=x=>{let k=0;walk(x,t=>{if(t.kind==='fraction'&&isAdd(unwrap(t.numerator)))k++});return k};
 if(multi(n)<multi(previous)&&cur[0]<=old[0])return true;
 if(cur[5]>0&&old[5]===0&&cur[0]<=old[0]&&cur[4]<=old[4]){
  const prev=terms(unwrap(previous));
  if(prev.filter(t=>linear.evaluateExact(t.n,q.variable).coefficient[0]!==0n).length>=2)return true;
 }
 return false;
}
function signedText(n,body){return n<0n?'-'+body:body}
function rt(r,v){const [n,d]=r;let body=d===1n?(v&&abs(n)===1n?'':String(abs(n))):rawRat(abs(n),d);return {sign:n<0n?-1:1,body:body+v}}
function combine(items){return items.map((x,i)=>(x.sign<0?'-':i?'+':'')+x.body).join('')||'0'}
function expTerms(n,v,sign=1n){
 if(n.kind==='group')return expTerms(n.child,v,sign);
 if(n.kind==='unary')return expTerms(n.child,v,sign*(n.op==='-'?-1n:1n));
 if(isAdd(n))return [...expTerms(n.left,v,sign),...expTerms(n.right,v,sign*(n.op==='-'?-1n:1n))];
 const ev=linear.evaluateExact(n,v);
 return [[ev.coefficient,v],[ev.constant,'']].filter(([r])=>r[0]!==0n).map(([r,l])=>rt([r[0]*sign,r[1]],l));
}
function finalText(q){const e=linear.evaluateExact(q.expression,q.variable);return combine([[e.coefficient,q.variable],[e.constant,'']].filter(([r])=>r[0]!==0n).map(([r,v])=>rt(r,v)))}
function models(q){
 const v=q.variable,n=q.expression,e=linear.evaluateExact(n,v),out=[];
 // Preserve original direct term order; compute each multiplication/division.
 out.push(combine(expTerms(n,v)));
 const values=atomic(n,v),coeffs=values.filter(t=>t[0][0]).map(t=>rt(t[0],'')),constants=values.filter(t=>t[1][0]).map(t=>rt(t[1],''));
 if(coeffs.length>1)out.push('('+combine(coeffs)+')'+v+(constants.length?(constants[0].sign<0?'-':'+')+combine(constants).replace(/^-/,''):''));
 if(['8','9'].includes(q.id)){
  const ds=denominators(n),lcm=ds.reduce((a,b)=>a*b/gcd(a,b),1n);
  const num=[];
  for(const t of terms(n)){
   let z=unwrap(t.n),s=t.sign;
   if(z.kind==='unary'){s*=z.op==='-'?-1n:1n;z=unwrap(z.child)}
   if(z.kind!=='fraction')continue;
   const a=linear.evaluateExact(z,v);
   for(const [r,l] of [[a.coefficient,v],[a.constant,'']])if(r[0])num.push(rt([s*r[0]*(lcm/r[1]),1n],l))
  }
  if(num.length)out.unshift(rawRat(combine(num),lcm));
 }
 return [...new Set(out)].filter(t=>{try{const p=linear.parseInput(t,v);return !standard(p,v)&&validIntermediate(q,p,n)}catch{return false}})
}
function sourceContext(ctx){
 const q=ctx.question,id=Number(q.id),a=sourceJudgments?.[id];
 if(!a||id<0||id>5||typeof q.attrs?.sourceId!=='string')return null;
 // Source mathematical decisions only; source stage compulsory-study and
 // source examination feedback are not inherited by the comprehensive drill.
 const evidence={...q,id:q.attrs.sourceId,attrs:{}};
 const c={...ctx,question:evidence,mode:'exam',roundNumber:null,phase:'early',forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],reachedStage:0,currentStage:1};
 try{
   const initial=a.getInitialStage(c);c.reachedStage=typeof initial==='number'?initial:0;c.currentStage=c.reachedStage+1;
   for(const input of ctx.acceptedSteps||[]){
    const r=a.judgeInput({...c,input});if(r.result==='intermediate'){c.reachedStage=r.stage;c.currentStage=r.stage+1;c.acceptedSteps.push(input);c.acceptedStageSteps.push({input,stage:r.stage});}
   }
 }catch{return null}
 return {a,c};
}
function delegated(ctx){
 const source=sourceContext(ctx);if(!source)return null;
 try{return source.a.judgeInput(source.c)}catch{return null}
}
function classify(ctx){
 if(typeof ctx.input!=='string'||!ctx.input.trim())return {result:'ignored',stage:null,reason:'empty'};
 const q=ctx.question;
 try{
  if(!linear.validateQuestion(q)||!/^([0-9])$/.test(q.id)||!['x','a','y','b'].includes(q.variable)||Number(q.id)<6&&!sourceContext(ctx))return {result:'incorrect',stage:null,reason:'invalidQuestion'};
  const n=linear.parseInput(ctx.input,q.variable),z=linear.evaluateExact(n,q.variable);
  if(!eq(z.coefficient,q.answer.coefficient.map(BigInt))||!eq(z.constant,q.answer.constant.map(BigInt)))return {result:'incorrect',stage:null,reason:'mathMismatch'};
  if(unnecessaryNotation(n)||gratuitousNestedOne(ctx,n)||gratuitousPositiveFractionSigns(ctx,n)||gratuitousZeroProduct(ctx,n)||gratuitousUnitProduct(ctx,n))return {result:'incorrect',stage:null,reason:'unnecessaryNotation'};
  // 122301 §7.1: additive fraction paths only; source5 reciprocal and
  // distributive calculations retain their approved source contracts.
  if(q.id==='8'&&!commonDenominatorWithin(q,n))return {result:'incorrect',stage:null,reason:'commonDenominatorProduct'};
  if(standard(n,q.variable))return {result:'correct',stage:Math.max(2,(ctx.reachedStage||0)+1)};
  if(hasAcceptedShape(ctx,n))return {result:'incorrect',stage:null,reason:'returnToAcceptedStep'};
  const source=delegated(ctx);
  if(source&&source.result==='intermediate')return {result:'intermediate',stage:(ctx.reachedStage||0)+1};
  if(['1','2'].includes(q.id)&&source?.result==='pending'&&source.reason==='nonLeastCommonDenominator')return {result:'pending',stage:null,reason:'nonLeastCommonDenominator'};
  // 122201 may itself use a decimal operand. Its accurately calculated
  // decimal result remains a valid source calculation stage, but 122301
  // final answers require integer/fraction and never use decimal substitutes.
  if(q.id==='3'&&source?.result==='correct'&&any(q.expression,x=>x.kind==='decimal')&&any(n,x=>x.kind==='decimal')&&
     key(n)!==key(q.expression)&&!(ctx.acceptedSteps||[]).some(t=>{try{return key(linear.parseInput(t,q.variable))===key(n)}catch{return false}}))
     return {result:'intermediate',stage:(ctx.reachedStage||0)+1};
  if(Number(q.id)<6)return {result:'incorrect',stage:null,reason:'sourceNotation'};
  // Standard-form terms in the wrong order are not an intermediate step.
  if(isAdd(n)&&positiveRatio(signed(n.left).value)&&mono(n.right,q.variable))return {result:'incorrect',stage:null,reason:'termOrder'};
  if(any(n,x=>bin(x,'*')&&x.multiplicationStyle==='implicit'&&x.right.kind==='variable'&&integer(x.left)===1n))return {result:'incorrect',stage:null,reason:'coefficientOne'};
  let prev=q.expression;
  for(const input of ctx.acceptedSteps||[]){try{prev=linear.parseInput(input,q.variable)}catch{}}
  if(!validIntermediate(q,n,prev))return {result:'incorrect',stage:null,reason:'nonProgress',feedback:{kind:'notation',...(ctx.mode==='practice'?{practiceMessage:'次の計算に進もう。'}:{})}};
  if(q.id==='9'&&id9Commonization(q,n,prev).pending)return {result:'pending',stage:null,reason:'nonLeastCommonDenominator'};
  return {result:'intermediate',stage:(ctx.reachedStage||0)+1};
 }catch{return {result:'incorrect',stage:null,reason:'format'};}
}
function judgeInput(ctx){return classify(ctx)}
// Pure private candidate-eligibility check; never invokes public manual judge
// callback, counters, state updates, UI or storage.
const isIntermediateModel=(ctx,input)=>{
 // An accepted shape is no longer a model destination, even when another
 // intermediate is currently displayed. Exact mathematical/format checks
 // remain in classify, and the student's alternative progress is permitted.
 try{if(hasAcceptedShape(ctx,linear.parseInput(input,ctx.question.variable)))return false;}catch{return false}
 return classify({...ctx,input}).result==='intermediate';
};
const hints=['同類項をまとめよう。','分母をそろえて同類項をまとめよう。','かっこの前の符号に気をつけてかっこを外そう。','乗法・除法と符号を確認しよう。','外側の数をかっこの各項にかけるか、わろう。','分数式の各項に着目し、通分・約分をしよう。','乗法を先に計算して同類項をまとめよう。','除法を先に計算して同類項をまとめよう。','同じ分母の分子をまとめよう。引く式の符号に気をつけよう。','通分して分子をまとめよう。'];
function modelOptions(ctx){
 const out=models(ctx.question),src=sourceContext(ctx);
 if(src)try{
  const c={...src.c,mode:'practice',roundNumber:ctx.question.attrs.sourceStage??1,phase:null};
  const t=src.a.getForcedStage(c);
  if(t!=='final'){const text=src.a.getForcedModel({...c,forceTarget:t});if(typeof text==='string'&&isIntermediateModel(ctx,text))out.unshift(text);}
 }catch{}
 return [...new Set(out)];
}
function target(ctx){
 try{const ms=modelOptions(ctx);let prev=ctx.question.expression;for(const input of ctx.acceptedSteps||[])prev=linear.parseInput(input,ctx.question.variable);
 return ms.some(t=>isIntermediateModel(ctx,t))?(ctx.reachedStage||0)+1:'final';}catch{return'final'}
}
return Object.freeze({bindSourceJudgments,judgeInput,getInitialStage:()=>0,
 getForcedStage:ctx=>ctx.mode==='exam'?'final':target(ctx),getIncorrectStage:ctx=>ctx.forceTarget??target(ctx),
 getForcedModel(ctx){if(ctx.mode==='exam'||ctx.forceTarget==null)return null;if(ctx.forceTarget==='final')return finalText(ctx.question);let prev=ctx.question.expression;for(const input of ctx.acceptedSteps||[])prev=linear.parseInput(input,ctx.question.variable);const model=modelOptions(ctx).find(t=>isIntermediateModel(ctx,t));if(!model)throw Error('122301 missing intermediate model');return model;},
 isForcedModelFinalAnswer(ctx,text){try{return standard(linear.parseInput(text,ctx.question.variable),ctx.question.variable)}catch{return false}},
 getNormalHint:ctx=>ctx.mode==='exam'?null:hints[Number(ctx.question.id)]||null,
 getForcedHint:ctx=>ctx.mode==='exam'||ctx.forceTarget==null?null:hints[Number(ctx.question.id)]||null,
 getOperationHint:ctx=>ctx.mode==='exam'?null:'途中式または答えを入力しよう。'});
}

/* Per-request immutable canonical-practice lease. Only the raw exercise
 * sequence, generated from official seeds, is shared for one exam invocation.
 * Both the preflight and the final validator reconstruct mathematics and
 * fixed quotas; exam generator never supplies its own verified keys. */
function make122301RequestAdapter(engine,linear,sourceKeyIndex,sourceFiveReader){
 const gen=make122301Generator(engine,linear,()=>new Set(sourceKeyIndex.keys));
 const initialValidator=make122301Validator(gen.canonicalPracticeQuestions,sourceFiveReader);
 const judge=make122301Judgment(linear);
 let lease=null;
 const deepFreeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(deepFreeze);Object.freeze(x)}return x};
 const error=code=>({ok:false,code});
 function generate(r){
  // Do not retain or reuse an earlier lease even when the same seed is repeated.
  lease=null;
  if(r?.mode!=='exam'){
   const check=engine.requestError(r,gen.metadata);if(check)return error(check);
   // Formal exercise history is derived from the approved canonical seeds,
   // never a caller-supplied alternate valid set. Test-only seed whitelist
   // comparisons use distinct noncanonical series and are isolated.
   if(r.phase>1&&r.seed===engine.practiceSeed(gen.metadata,r.phase)){
    const expected=gen.canonicalPracticeQuestions(r.phase-1);
    if(!expected||JSON.stringify(expected)!==JSON.stringify(r.previous))return error('INVALID_REQUEST')
   }
   return gen.generate(r)
  }
  const check=engine.requestError(r,gen.metadata);if(check)return error(check);
  const raw=gen.canonicalPracticeQuestions();if(!Array.isArray(raw)||raw.length!==500)return error('SEARCH_LIMIT_UNPROVEN');
  const all=deepFreeze(raw);let prior=[];const preflightValidator=make122301Validator((until=5)=>all.slice(0,100*until),sourceFiveReader);
  for(let phase=1;phase<=5;phase++){
   const seed=engine.practiceSeed(gen.metadata,phase),rq={material:'122301',mode:'practice',phase,count:100,seed,previous:prior.slice()},questions=all.slice((phase-1)*100,phase*100),
    set={material:'122301',mode:'practice',phase,seed,generationVersion:gen.metadata.generationVersion,problemSetId:gen.metadata.problemSetId,questions,plan:{}};
   const v=preflightValidator.validate(rq,set);if(v?.ok!==true||v.errors?.length||!questions.every(engine.exact))return error('VALIDATION_FAILURE');
   prior.push(...questions);
  }
  // This lease is consumed by validate exactly once; one request per Worker.
  // A different request never reads it and clears it before generating.
  const set=gen.generate(r,all);
  if(set?.ok===false)return set;
  if(!engine.verify(r,gen.metadata,set))return error('VALIDATION_FAILURE');
  lease={request:JSON.stringify(r),all};
  return set
 }
 function validate(r,set){
  const active=lease;lease=null;
  if(r?.mode!=='exam')return initialValidator.validate(r,set);
  if(!active||active.request!==JSON.stringify(r))return{ok:false,errors:[{code:'122301-CANONICAL-LEASE',detail:'request-local canonical sequence missing or stale'}]};
  // No generator-provided identity keys; independent validator re-parses the
  // immutable raw 500, its math, distribution and its own exact identities.
  const independent=make122301Validator((until=5)=>active.all.slice(0,until*100),sourceFiveReader);
  return independent.validate(r,set)
 }
 return Object.freeze({metadata:gen.metadata,getQuestionIdentity:gen.getQuestionIdentity,getQuestionLabel:gen.getQuestionLabel,...judge,generate,validate})
}
if(REVIEW_INDEX.complete!==true||REVIEW_INDEX.rawCount!==3000||REVIEW_INDEX.sources.length!==6)throw Error('122301 review index incomplete');const adapter=make122301RequestAdapter(engine,linear,REVIEW_INDEX);if(!engine.metadataValid(adapter.metadata))throw Error('122301 metadata contract');if(typeof module==='object'&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;})(globalThis);
