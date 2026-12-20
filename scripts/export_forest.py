"""Export the URL-Phishing-Detection Random Forest for the browser demo.

Usage: python export_forest.py <URL-Phishing-Detection repo> <output directory> <json list of test links>
Writes forest.dat (gzip) and a parity file with scikit-learn's own answers.
Thresholds are stored as integers: every feature is a whole number, so the scaler can be folded into them.
"""
import gzip, json, pickle, struct, sys, warnings
import numpy as np, pandas as pd
warnings.filterwarnings("ignore")
repo, out, links = sys.argv[1:4]
sys.path.insert(0, repo)
from feature_extraction import FeatureExtraction  # noqa: E402

model = pickle.load(open(f"{repo}/web_gui/static/best_model_rf.pkl", "rb"))
scaler, forest = model.steps[0][1], model.steps[1][1]
names = list(model.feature_names_in_)

def whole_threshold(feature, threshold):
    scaled = lambda k: np.float32(k * scaler.scale_[feature] + scaler.min_[feature])
    k = int(np.floor((threshold - scaler.min_[feature]) / scaler.scale_[feature])) + 2
    while k > 0 and scaled(k) > threshold:
        k -= 1
    assert scaled(k) <= threshold < scaled(k + 1) and 0 <= k < 65536
    return k

feature, right, threshold, share, sizes = [], [], [], [], []
for estimator in forest.estimators_:
    t = estimator.tree_
    p = t.value[:, 0, 1] / t.value[:, 0, :].sum(1)
    sizes.append(t.node_count)
    for i in range(t.node_count):
        inner = t.feature[i] >= 0
        assert not inner or t.children_left[i] == i + 1
        feature.append(t.feature[i] if inner else 255)
        right.append(t.children_right[i] if inner else 0)
        threshold.append(whole_threshold(t.feature[i], t.threshold[i]) if inner else 0)
        share.append(round(p[i] * 65535))
raw = struct.pack("<I", len(sizes)) + np.array(sizes, "<u4").tobytes()
raw += b"".join(np.array(a, "<u2").tobytes() for a in (right, threshold, share)) + np.array(feature, "u1").tobytes()
open(f"{out}/forest.dat", "wb").write(gzip.compress(raw, 9, mtime=0))
json.dump(names, open(f"{out}/forest-features.json", "w"))

def row(url):
    x = FeatureExtraction(url)
    d = {"URL_LENGTH": x.url_length, "HAVE_IP": x.have_ip_address(), "LONGER_THAN_MEAN": x.url_longer_than(59), **x.count_characters(),
         "HAVE_HTTPS": x.have_https(), "ABNORMAL_URL": x.abnormal_url, "DIGITS_AMOUNT": x.count_digits(), "LETTERS_AMOUNT": x.count_letters(),
         "PATH_DEPTH": x.path_depth(), "DOTS_IN_NETLOC": x.dots_in_netloc(), "NETLOC_LEN": x.netloc_length(),
         "HAVE_SHORTENING_PATTERNS": x.have_shortening_patterns(), "HAVE_WWW_PREFIX": x.have_www_in_netloc(),
         "NUMBER_OF_WORDS_IN_NETLOC": x.count_words_in_netloc()}
    return [int(d[n]) for n in names]

urls = json.load(open(links))
rows = [row(u) for u in urls]
p = model.predict_proba(pd.DataFrame(rows, columns=names))[:, 1]
json.dump([[u, r, round(float(v), 6)] for u, r, v in zip(urls, rows, p)], open(f"{out}/forest-parity.json", "w"), ensure_ascii=False)
print("raw", len(raw), "gzip", len(gzip.compress(raw, 9)), "links", len(urls))
