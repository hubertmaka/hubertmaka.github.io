"""Average the per-file thesis results of every model into src/data/models.json.

Usage: python export_models.py <speech-enhancement-evaluations repo> <output file>
Checks the averages against the tables published in the thesis, wherever they have the value.
The noisy input without gaps was scored only for 290 files of speakers p104 and p105. "paired" holds each
model's score on exactly those files, so that before and after compare the same recordings.
PESQ and STOI are left out: for MelReGAN the thesis counts them against another reference, so they do not compare.
Processing times are left out too: the GPU was not synchronised when they were taken.
"""
import csv, json, sys
from pathlib import Path

repo, out = Path(sys.argv[1]), Path(sys.argv[2])
GAPS = [0, 20, 40, 60, 80, 100]
# name in the thesis tables: (metrics file, word error file, recordings without a clean original, millions of parameters)
MODELS = {
    "X_noisy": ("noisy_metrics{}", "noisy_wer{}", "blind_metrics", None),
    "MelReGAN": ("melregan_ov_metrics{}_vs_hfg", "melregan_ov_wer{}", "blind_melregan_metrics", 25.2),
    "SGMSE+": ("sgmse_metrics{}", "sgmse_wer{}", "blind_sgmse_metrics", 65.6),
    "CleanUNet": ("cleanunet_metrics{}", "cleanunet_wer{}", "blind_cleanunet_metrics", 46.1),
    "Conv-TasNet": ("convtasnet{}", "convtasnet_wer{}", "blind_convtasnet_metrics", 5.0),
    "MetricGAN+": ("metricgan{}", "metricgan_wer{}", "blind_metricgan_metrics", 1.9),
    "RVAE": ("rvae_metrics{}", "rvae_wer{}", "blind_rvae_metrics", 1.0),
    "CDiffuSE": ("cdiffuse_metrics{}", "cdiffuse_wer{}", "blind_cdiffuse_metrics", 4.3),
    "HiFi-GAN": ("hifigan{}", "hifigan_wer{}", "blind_hifigan_metrics", 13.9),
}
NUMBER = lambda text: None if text in (None, "", "NaN", "nan") else float(text)

def rows(name):
    with open(repo / "results" / f"{name}.csv") as file:
        return [row for row in csv.DictReader(file) if row["relative_path"].endswith(".wav")]

def mean(table, column):
    values = [v for v in (NUMBER(row.get(column)) for row in table) if v is not None]
    return sum(values) / len(values) if values else None

def published(name, model, metric=None, gap=None):
    with open(repo / "results_aggregated" / name) as file:
        for row in csv.DictReader(file):
            if row["model"] == model and (metric is None or row["metric"] == metric) and (gap is None or row["gap_ms"] == str(gap)):
                return NUMBER(row["mean"])

scored_input = {row["relative_path"] for row in rows("noisy_metrics")}
result = []
for model, (metrics, wer, blind, size) in MODELS.items():
    entry = {"name": model, "size": size, "dnsmos": [], "squim": [], "wer": []}
    for gap in GAPS:
        suffix = f"-{gap}ms" if gap else ""
        table, words = rows(metrics.format(suffix)), rows(wer.format(suffix))
        values = {"dnsmos": mean(table, "tm_dnsmos_p808_mos"), "squim": mean(table, "squim_mos"), "wer": mean(words, "wer")}
        checks = [("dnsmos", published("gap_dnsmos_mean_ci.csv", model, gap=gap)), ("wer", published("gap_wer_mean_ci.csv", model, gap=gap))]
        if gap == 0:
            checks += [("squim", published("baseline_mean_ci.csv", model, "SQUIM MOS"))]
        for key, expected in checks:
            assert expected is not None and abs(values[key] - expected) < 2e-3, (model, gap, key, values[key], expected)
        if gap == 0:
            same = [row for row in table if row["relative_path"] in scored_input]
            assert len(same) == len(scored_input) == 290, (model, len(same))
            entry["paired"] = {"dnsmos": round(mean(same, "tm_dnsmos_p808_mos"), 3), "squim": round(mean(same, "squim_mos"), 3)}
        for key, value in values.items():
            entry[key].append(round(value, 3))
    table = rows(blind)
    entry["blind"] = {"dnsmos": mean(table, "tm_dnsmos_p808_mos"), "squim": mean(table, "squim_mos")}
    for key, metric in (("dnsmos", "DNSMOS P.808"), ("squim", "SQUIM MOS")):
        expected = published("blind_mean_ci.csv", model, metric)
        if expected is None:  # measured, but left out of the published table
            print(f"{model} {metric}: {entry['blind'][key]:.3f} has no published value to check against")
        else:
            assert abs(entry["blind"][key] - expected) < 2e-3, (model, key, entry["blind"][key], expected)
        entry["blind"][key] = round(entry["blind"][key], 3)
    result.append(entry)
count = lambda name, column: sum(NUMBER(row.get(column)) is not None for row in rows(name))
files = {"test": count("melregan_ov_metrics_vs_hfg", "tm_dnsmos_p808_mos"), "input": len(scored_input), "transcripts": count("melregan_ov_wer", "wer"), "blind": count("blind_metrics", "tm_dnsmos_p808_mos")}
out.write_text(json.dumps({"gaps": GAPS, "files": files, "cleanWer": round(mean(rows("clean_wer"), "wer"), 3), "models": result}, separators=(",", ":")))
print(f"{len(result)} rows match the published tables where those have a value")
