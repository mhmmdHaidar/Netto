import { useCallback, useRef, useState } from 'react';
import CalculationModeTabs from './components/calculator/CalculationModeTabs.jsx';
import CostInputCard from './components/calculator/CostInputCard.jsx';
import MarketplaceConfigCard from './components/calculator/MarketplaceConfigCard.jsx';
import ProfitDonutChart from './components/calculator/ProfitDonutChart.jsx';
import ProfitSummaryPanel from './components/calculator/ProfitSummaryPanel.jsx';
import MarketplaceComparisonTable from './components/comparison/MarketplaceComparisonTable.jsx';
import GuideModal from './components/guide/GuideModal.jsx';
import Navbar from './components/layout/Navbar.jsx';
import SavedSkuList from './components/sku/SavedSkuList.jsx';
import ToastNotification from './components/ui/ToastNotification.jsx';
import { useNettoCalculator } from './hooks/useNettoCalculator.js';

export default function App() {
  const {
    editingSkuId,
    productName,
    setProductName,
    costs,
    updateCostField,
    hppSummary,
    activePresetId,
    selectPreset,
    activeMarketplaceConfig,
    updateMarketplaceField,
    resetActivePreset,
    mode,
    setMode,
    sellingPrice,
    setSellingPrice,
    sellerDiscount,
    setSellerDiscount,
    targetType,
    setTargetType,
    targetValue,
    setTargetValue,
    roundingOption,
    setRoundingOption,
    calculationResult,
    comparisonList,
    applyRecommendedPriceToProfitCheck,
    savedSkus,
    saveCurrentSku,
    loadSkuIntoCalculator,
    deleteSavedSku,
    clearAllSavedSkus,
    loadSamplePresets,
    resetCalculator,
    copySummary,
    exportSavedSkusCsv,
  } = useNettoCalculator();

  const [toast, setToast] = useState(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const guideTriggerRef = useRef(null);

  const handleOpenGuide = useCallback(() => {
    setIsGuideOpen(true);
  }, []);

  const handleCloseGuide = useCallback(() => {
    setIsGuideOpen(false);
    requestAnimationFrame(() => {
      guideTriggerRef.current?.focus();
    });
  }, []);

  const showToast = useCallback((message, tone = 'info') => {
    setToast({
      id: Date.now(),
      message,
      tone,
    });
  }, []);

  const handleLoadSamples = useCallback(() => {
    const res = loadSamplePresets();
    if (!res.ok) {
      showToast(res.error || 'Gagal memuat contoh produk.', 'error');
      return;
    }
    if (res.addedCount > 0) {
      showToast(`${res.addedCount} contoh produk ditambahkan ke daftar SKU.`, 'success');
    } else if (res.loadedFirstSample) {
      showToast('Contoh produk dimuat ke kalkulator.', 'info');
    } else {
      showToast('Semua contoh produk sudah tersedia di daftar SKU.', 'info');
    }
  }, [loadSamplePresets, showToast]);

  const handleSaveSku = useCallback(() => {
    const res = saveCurrentSku();
    if (!res.ok) {
      showToast(res.error || 'Gagal menyimpan SKU.', 'error');
      return;
    }
    showToast(
      res.isUpdate
        ? `SKU "${res.item.productName}" diperbarui.`
        : `SKU "${res.item.productName}" tersimpan ke daftar lokal.`,
      'success',
    );
  }, [saveCurrentSku, showToast]);

  const handleCopySummary = useCallback(async () => {
    const res = await copySummary();
    if (res.ok) {
      showToast('Rincian hitungan disalin ke clipboard.', 'success');
    } else {
      showToast('Tidak dapat mengakses clipboard browser.', 'error');
    }
    return res;
  }, [copySummary, showToast]);

  const handleExportCsv = useCallback(() => {
    const res = exportSavedSkusCsv();
    if (res.ok) {
      showToast(`File ${res.filename} (${res.rowCount} SKU) berhasil diunduh.`, 'success');
    } else {
      showToast('Tambahkan atau muat SKU terlebih dahulu sebelum mengunduh CSV.', 'error');
    }
  }, [exportSavedSkusCsv, showToast]);

  const handleLoadSku = useCallback(
    (skuId) => {
      const res = loadSkuIntoCalculator(skuId);
      if (res.ok) {
        showToast(`"${res.item.productName}" dimuat ke kalkulator.`, 'info');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [loadSkuIntoCalculator, showToast],
  );

  const handleDeleteSku = useCallback(
    (skuId) => {
      const res = deleteSavedSku(skuId);
      if (res.ok) {
        showToast('SKU dihapus dari daftar tersimpan.', 'info');
      }
    },
    [deleteSavedSku, showToast],
  );

  const handleClearAll = useCallback(() => {
    const res = clearAllSavedSkus();
    if (res.ok) {
      showToast('Seluruh daftar SKU tersimpan berhasil dikosongkan.', 'info');
    }
  }, [clearAllSavedSkus, showToast]);

  const handleApplyRecommended = useCallback(() => {
    if (applyRecommendedPriceToProfitCheck()) {
      showToast('Harga rekomendasi diterapkan ke Mode Cek Profit.', 'success');
    }
  }, [applyRecommendedPriceToProfitCheck, showToast]);

  const handleResetPreset = useCallback(() => {
    resetActivePreset();
    showToast('Tarif preset dikembalikan ke nilai bawaan.', 'info');
  }, [resetActivePreset, showToast]);

  return (
    <div className="min-h-screen bg-white text-[#061B31]">
      <a
        href="#kalkulator"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[4px] focus:bg-[#533AFD] focus:px-4 focus:py-2.5 focus:text-[14px] focus:font-medium focus:text-white"
      >
        Langsung ke kalkulator
      </a>

      <Navbar
        savedCount={savedSkus.length}
        onLoadSamples={handleLoadSamples}
        onOpenGuide={handleOpenGuide}
        guideButtonRef={guideTriggerRef}
      />

      <main
        id="kalkulator"
        className="mx-auto max-w-6xl space-y-14 px-4 pt-8 pb-16 sm:space-y-20 sm:px-6 sm:pt-12 sm:pb-24 lg:px-8"
      >
        <section className="max-w-3xl space-y-3 border-b border-[#E5EDF5] pb-8">
          <h1 className="text-[32px] font-light leading-[36px] tracking-[-0.02em] text-[#061B31] sm:text-[42px] sm:leading-[48px] lg:text-[48px] lg:leading-[55.2px]">
            Kalkulator HPP &amp; Biaya Admin Marketplace
          </h1>
          <p className="text-[16px] font-light leading-[26px] tracking-[-0.01em] text-[#556375] sm:text-[18px] sm:leading-[28px]">
            Hitung modal presisi, simulasi potongan platform, dan tentukan harga jual minimum tanpa login.
          </p>
        </section>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          <div className="min-w-0 space-y-6">
            <CostInputCard
              productName={productName}
              onProductNameChange={setProductName}
              costs={costs}
              onCostChange={updateCostField}
              hppSummary={hppSummary}
              editingSkuId={editingSkuId}
            />

            <MarketplaceConfigCard
              activePresetId={activePresetId}
              onSelectPreset={selectPreset}
              config={activeMarketplaceConfig}
              onFieldChange={updateMarketplaceField}
              onResetPreset={handleResetPreset}
            />

            <CalculationModeTabs
              mode={mode}
              onModeChange={setMode}
              sellingPrice={sellingPrice}
              onSellingPriceChange={setSellingPrice}
              sellerDiscount={sellerDiscount}
              onSellerDiscountChange={setSellerDiscount}
              targetType={targetType}
              onTargetTypeChange={setTargetType}
              targetValue={targetValue}
              onTargetValueChange={setTargetValue}
              roundingOption={roundingOption}
              onRoundingOptionChange={setRoundingOption}
            />
          </div>

          <div className="min-w-0 space-y-6 lg:sticky lg:top-24">
            <ProfitSummaryPanel
              calculationResult={calculationResult}
              marketplaceConfig={activeMarketplaceConfig}
              editingSkuId={editingSkuId}
              onSaveSku={handleSaveSku}
              onCopySummary={handleCopySummary}
              onApplyRecommendedPrice={handleApplyRecommended}
              onResetForm={resetCalculator}
              onLoadSamples={handleLoadSamples}
            />

            <ProfitDonutChart calculationResult={calculationResult} />
          </div>
        </div>

        <MarketplaceComparisonTable
          comparisonList={comparisonList}
          activePresetId={activePresetId}
          mode={mode}
          hppSummary={hppSummary}
          sellingPrice={sellingPrice}
          targetValue={targetValue}
          onSelectPreset={selectPreset}
        />

        <SavedSkuList
          savedSkus={savedSkus}
          editingSkuId={editingSkuId}
          onLoadSku={handleLoadSku}
          onDeleteSku={handleDeleteSku}
          onClearAll={handleClearAll}
          onLoadSamples={handleLoadSamples}
          onExportCsv={handleExportCsv}
        />
      </main>

      <footer className="border-t border-[#E5EDF5] bg-white py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-[13px] text-[#556375] sm:px-6 lg:px-8">
          <p>
            Netto memproses seluruh data HPP dan margin 100% di browser Anda tanpa mengirim data ke server.
          </p>
          <a
            href="#kalkulator"
            className="inline-flex min-h-[44px] items-center font-normal text-[#533AFD] transition-colors hover:underline"
          >
            Kembali ke atas
          </a>
        </div>
      </footer>

      <GuideModal isOpen={isGuideOpen} onClose={handleCloseGuide} />

      <ToastNotification toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
